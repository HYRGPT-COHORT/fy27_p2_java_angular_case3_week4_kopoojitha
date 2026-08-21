import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AppDataService } from '../core/app-data.service';
import { IssueStatus, User } from '../core/models';

type DashboardPriority = 'Low' | 'Medium' | 'High';

interface DashboardIssue {
  id: number;
  title: string;
  description: string;
  creationDate: string;
  priority: DashboardPriority;
  assignee: string;
  assigneeImage: string;
  status: IssueStatus;
}

interface DashboardProject {
  id: number;
  name: string;
  ownerName: string;
  startDate: string;
  endDate: string;
  issues: DashboardIssue[];
}

@Component({
  selector: 'app-project-owner-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './project-owner-dashboard.html',
  styleUrl: './project-owner-dashboard.css'
})
export class ProjectOwnerDashboard {
  searchText = '';
  selectedProjectId = 0;
  selectedAssignee = 'All';
  selectedPriority = 'All';
  owner: User & { projectsCreated: number; issuesCreated: number };
  projects: DashboardProject[];

  constructor(
    private router: Router,
    private dataService: AppDataService
  ) {
    const currentUser = this.dataService.getCurrentUser();
    const projectOwner = currentUser?.role === 'PROJECT_OWNER'
      ? currentUser
      : this.dataService.getUsers('PROJECT_OWNER')[0];
    const ownedProjects = this.dataService.getProjects(projectOwner.id);

    this.projects = ownedProjects.map(project => ({
      ...project,
      ownerName: projectOwner.name,
      startDate: this.dataService.formatDate(project.startDate),
      endDate: this.dataService.formatDate(project.endDate),
      issues: this.dataService.getIssues(project.id).map(issue => ({
        id: issue.id,
        title: issue.summary,
        description: issue.description,
        creationDate: this.dataService.formatDate(issue.creationDate),
        priority: this.toDisplayPriority(issue.priority),
        assignee: this.dataService.getUser(issue.assigneeId)?.name ?? 'Unassigned',
        assigneeImage: this.dataService.getUser(issue.assigneeId)?.profileImage ?? '',
        status: issue.status
      }))
    }));
    this.selectedProjectId = this.projects[0]?.id ?? 0;
    this.owner = {
      ...projectOwner,
      projectsCreated: this.projects.length,
      issuesCreated: this.projects.reduce((total, project) => total + project.issues.length, 0)
    };
  }

  get selectedProject(): DashboardProject | undefined {
    return this.projects.find(project => project.id === Number(this.selectedProjectId));
  }

  get assignees(): string[] {
    return [...new Set(this.selectedProject?.issues.map(issue => issue.assignee) ?? [])];
  }

  getIssues(status: IssueStatus): DashboardIssue[] {
    return (this.selectedProject?.issues ?? []).filter(issue =>
      issue.status === status &&
      this.matchesSearch(issue) &&
      (this.selectedAssignee === 'All' || issue.assignee === this.selectedAssignee) &&
      (this.selectedPriority === 'All' || issue.priority === this.selectedPriority)
    );
  }

  projectChanged(): void {
    this.searchText = '';
    this.selectedAssignee = 'All';
    this.selectedPriority = 'All';
  }

  get projectCount(): number {
    return this.projects.length;
  }

  get totalIssueCount(): number {
    return this.projects.reduce((total, project) => total + project.issues.length, 0);
  }

  viewIssue(issueId: number): void {
    this.router.navigate(['/issue-detail', issueId]);
  }

  createProject(): void {
    this.router.navigate(['/create-project']);
  }

  createIssue(): void {
    this.router.navigate(['/create-issue']);
  }

  goToDashboard(): void {
    this.router.navigate(['/project-owner-dashboard']);
  }

  logout(): void {
    this.dataService.logout();
    this.router.navigate(['/login']);
  }

  private toDisplayPriority(priority: 'LOW' | 'MEDIUM' | 'HIGH'): DashboardPriority {
    return `${priority.charAt(0)}${priority.slice(1).toLowerCase()}` as DashboardPriority;
  }

  private matchesSearch(issue: DashboardIssue): boolean {
    const search = this.searchText.trim();
    if (!search) {
      return true;
    }
    try {
      const expression = new RegExp(search, 'i');
      return expression.test(issue.title) || expression.test(issue.description);
    } catch {
      const normalized = search.toLowerCase();
      return issue.title.toLowerCase().includes(normalized) || issue.description.toLowerCase().includes(normalized);
    }
  }
}
