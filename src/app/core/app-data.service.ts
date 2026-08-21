import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, forkJoin, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap, timeout } from 'rxjs/operators';
import {
  Issue,
  IssuePriority,
  IssueStatus,
  NewIssue,
  NewProject,
  Project,
  SignupRequest,
  User,
  UserRole
} from './models';

interface UserApiResponse {
  id: number;
  name: string;
  email: string;
  profileImage: string | null;
  role: UserRole;
  createdAt: string;
}

interface LoginApiResponse {
  message: string;
  user: UserApiResponse;
}

interface ProjectApiResponse {
  id: number;
  projectName: string;
  ownerId: number;
  startDate: string;
  endDate: string;
  createdAt: string;
}

interface IssueApiResponse {
  id: number;
  summary: string;
  projectId: number;
  ownerId: number;
  description: string;
  priority: IssuePriority | 'CRITICAL';
  assigneeId: number | null;
  status: string;
  comments: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CreateUserApiResponse {
  message: string;
  userId: number;
  loginUrl: string;
}

interface IssueApiRequest {
  summary: string;
  projectId: number;
  ownerId: number;
  description: string;
  priority: IssuePriority;
  assigneeId: number;
  status: string;
  comments: string | null;
}

const API_URL = 'http://localhost:8080/api';
const SESSION_USER_KEY = 'issueTrackerCurrentUser';

@Injectable({ providedIn: 'root' })
export class AppDataService {
  private users: User[] = [];
  private projects: Project[] = [];
  private issues: Issue[] = [];
  private currentUser = this.loadCurrentUser();

  constructor(private http: HttpClient) {}

  initialize(): Promise<void> {
    return firstValueFrom(
      forkJoin({
        users: this.http.get<UserApiResponse[]>(`${API_URL}/users`),
        projects: this.http.get<ProjectApiResponse[]>(`${API_URL}/projects`),
        issues: this.http.get<IssueApiResponse[]>(`${API_URL}/issues`)
      }).pipe(
        tap(({ users, projects, issues }) => {
          this.users = users.map(user => this.toUser(user));
          this.projects = projects.map(project => this.toProject(project));
          this.issues = issues.map(issue => this.toIssue(issue));
        }),
        map(() => undefined),
        catchError(error => {
          console.error('Unable to initialize data from API Gateway.', error);
          return of(undefined);
        })
      )
    );
  }

  getUsers(role?: UserRole): User[] {
    return this.users
      .filter(user => !role || user.role === role)
      .map(user => ({ ...user }));
  }

  getUser(id: number): User | undefined {
    return this.users.find(user => user.id === id);
  }

  getCurrentUser(): User | undefined {
    return this.currentUser ? { ...this.currentUser } : undefined;
  }

  login(email: string, password: string, role: UserRole): Observable<User> {
    return this.http.post<LoginApiResponse>(`${API_URL}/users/login`, {
      email: email.trim().toLowerCase(),
      password
    }).pipe(
      map(response => this.toUser(response.user)),
      map(user => {
        if (user.role !== role) {
          throw new Error(`This account is registered as ${user.role === 'PROJECT_OWNER' ? 'Project Owner' : 'Assignee'}.`);
        }
        return user;
      }),
      tap(user => {
        this.currentUser = user;
        this.upsertUser(user);
        sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
      })
    );
  }

  signup(request: SignupRequest): Observable<boolean> {
    return this.http.post(`${API_URL}/users`, request, { responseType: 'text' }).pipe(
      map(() => true)
    );
  }

  logout(): void {
    this.currentUser = undefined;
    sessionStorage.removeItem(SESSION_USER_KEY);
  }

  getProjects(ownerId?: number): Project[] {
    return this.projects
      .filter(project => ownerId === undefined || project.ownerId === ownerId)
      .map(project => ({ ...project }));
  }

  getProject(id: number): Project | undefined {
    return this.projects.find(project => project.id === id);
  }

  createProject(project: NewProject): Observable<Project> {
    return this.http.post(`${API_URL}/projects`, {
      projectName: project.name,
      ownerId: project.ownerId,
      startDate: project.startDate,
      endDate: project.endDate
    }, { responseType: 'text' }).pipe(
      map(response => {
        const parsed = this.parseProjectResponse(response);
        return parsed
          ? this.toProject(parsed)
          : { ...project, id: this.nextProjectId() };
      }),
      tap(created => this.projects.push(created))
    );
  }

  getIssues(projectId?: number, assigneeId?: number): Issue[] {
    return this.issues
      .filter(issue => projectId === undefined || issue.projectId === projectId)
      .filter(issue => assigneeId === undefined || issue.assigneeId === assigneeId)
      .map(issue => ({ ...issue, tags: [...issue.tags] }));
  }

  getIssue(id: number): Issue | undefined {
    const issue = this.issues.find(candidate => candidate.id === id);
    return issue ? { ...issue, tags: [...issue.tags] } : undefined;
  }

  createIssue(issue: NewIssue): Observable<Issue> {
    const project = this.getProject(issue.projectId);
    if (!project) {
      return throwError(() => new Error('The selected project is unavailable.'));
    }

    return this.http.post<IssueApiResponse>(`${API_URL}/issues`, this.toIssueRequest(issue, project.ownerId)).pipe(
      map(response => this.toIssue(response)),
      tap(created => this.issues.push(created))
    );
  }

  updateIssue(id: number, changes: Partial<Omit<Issue, 'id'>>): Observable<Issue | undefined> {
    const existing = this.getIssue(id);
    if (!existing) {
      return of(undefined);
    }

    const updated = { ...existing, ...changes };
    const project = this.getProject(updated.projectId);
    if (!project) {
      return throwError(() => new Error('The issue project is unavailable.'));
    }

    return this.http.put(`${API_URL}/issues/${id}`, this.toIssueRequest(updated, project.ownerId), { responseType: 'text' }).pipe(
      timeout(10000),
      map(response => {
        const body = response.trim();
        return body ? this.toIssue(JSON.parse(body) as IssueApiResponse) : updated;
      }),
      tap(saved => {
        const index = this.issues.findIndex(issue => issue.id === id);
        this.issues[index] = saved;
      })
    );
  }

  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return new Intl.DateTimeFormat('en-GB').format(date).replaceAll('/', '-');
  }

  private toUser(response: UserApiResponse): User {
    return {
      id: response.id,
      name: response.name,
      email: response.email,
      profileImage: response.profileImage ?? '',
      role: response.role
    };
  }

  private toProject(response: ProjectApiResponse): Project {
    return {
      id: response.id,
      name: response.projectName,
      ownerId: response.ownerId,
      startDate: response.startDate,
      endDate: response.endDate
    };
  }

  private parseProjectResponse(response: string): ProjectApiResponse | undefined {
    try {
      const parsed = JSON.parse(response) as Partial<ProjectApiResponse>;
      if (
        typeof parsed.id === 'number' &&
        typeof parsed.projectName === 'string' &&
        typeof parsed.ownerId === 'number' &&
        typeof parsed.startDate === 'string' &&
        typeof parsed.endDate === 'string'
      ) {
        return parsed as ProjectApiResponse;
      }
    } catch {
      return undefined;
    }
    return undefined;
  }

  private nextProjectId(): number {
    return -Date.now();
  }

  private toIssue(response: IssueApiResponse): Issue {
    return {
      id: response.id,
      summary: response.summary,
      projectId: response.projectId,
      type: 'BUG',
      priority: response.priority === 'CRITICAL' ? 'HIGH' : response.priority,
      description: response.description,
      assigneeId: response.assigneeId ?? 0,
      tags: response.comments ? response.comments.split(',').map(tag => tag.trim()).filter(Boolean) : [],
      storyPoint: 3,
      sprint: 1,
      status: this.normalizeStatus(response.status),
      creationDate: response.createdAt,
      lastUpdated: response.updatedAt
    };
  }

  private toIssueRequest(issue: NewIssue | Issue, ownerId: number): IssueApiRequest {
    return {
      summary: issue.summary,
      projectId: issue.projectId,
      ownerId,
      description: issue.description,
      priority: issue.priority,
      assigneeId: issue.assigneeId,
      status: this.toBackendStatus(issue.status),
      comments: issue.tags.length > 0 ? issue.tags.join(', ') : null
    };
  }

  private normalizeStatus(status: string): IssueStatus {
    const normalized = status.trim().toUpperCase().replaceAll(' ', '_').replaceAll('-', '_');
    if (normalized === 'DEVELOPMENT' || normalized === 'IN_PROGRESS') {
      return 'DEVELOPMENT';
    }
    if (normalized === 'TESTING') {
      return 'TESTING';
    }
    if (normalized === 'COMPLETED' || normalized === 'DONE' || normalized === 'CLOSED') {
      return 'COMPLETED';
    }
    return 'TO-DO';
  }

  private toBackendStatus(status: IssueStatus): string {
    return status === 'TO-DO' ? 'TO_DO' : status;
  }

  private upsertUser(user: User): void {
    const index = this.users.findIndex(candidate => candidate.id === user.id);
    if (index >= 0) {
      this.users[index] = user;
    } else {
      this.users.push(user);
    }
  }

  private loadCurrentUser(): User | undefined {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_USER_KEY) ?? 'null') ?? undefined;
    } catch {
      sessionStorage.removeItem(SESSION_USER_KEY);
      return undefined;
    }
  }
}
