export type UserRole = 'PROJECT_OWNER' | 'ASSIGNEE';
export type IssueStatus = 'TO-DO' | 'DEVELOPMENT' | 'TESTING' | 'COMPLETED';
export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type IssueType = 'BUG' | 'TASK' | 'STORY';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  profileImage: string;
}

export interface Project {
  id: number;
  name: string;
  ownerId: number;
  startDate: string;
  endDate: string;
}

export interface Issue {
  id: number;
  summary: string;
  projectId: number;
  type: IssueType;
  priority: IssuePriority;
  description: string;
  assigneeId: number;
  tags: string[];
  storyPoint: number;
  sprint: number;
  status: IssueStatus;
  creationDate: string;
  lastUpdated: string;
}

export type NewProject = Omit<Project, 'id'>;
export type NewIssue = Omit<Issue, 'id' | 'creationDate' | 'lastUpdated'>;

export interface SignupRequest extends Omit<User, 'id'> {
  password: string;
}