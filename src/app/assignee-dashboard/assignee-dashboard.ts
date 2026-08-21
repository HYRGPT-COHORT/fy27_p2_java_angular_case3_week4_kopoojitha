import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AppDataService } from '../core/app-data.service';
import { IssueStatus } from '../core/models';

type DisplayPriority = 'Low' | 'Medium' | 'High';

interface AssigneeIssueView {
  id: number;
  title: string;
  description: string;
  creationDate: string;
  priority: DisplayPriority;
  assignee: string;
  assigneeImage: string;
  status: IssueStatus;
}

@Component({
  selector: 'app-assignee-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './assignee-dashboard.html',
  styleUrl: './assignee-dashboard.css'
})
export class AssigneeDashboard {
  searchText = '';
  assignee!: { name: string; email: string; profileImage: string; issuesAssigned: number };
  issues!: AssigneeIssueView[];

  constructor(
    private router: Router,
    private dataService: AppDataService
  ) {
    this.loadIssues();
  }

  ngOnInit(): void {
    this.dataService.initialize().then(() => this.loadIssues());
  }

  private loadIssues(): void {
    const currentUser = this.dataService.getCurrentUser();
    const assigneeUser = currentUser?.role === 'ASSIGNEE'
      ? currentUser
      : this.dataService.getUsers('ASSIGNEE')[0];
    this.issues = this.dataService.getIssues(undefined, assigneeUser.id).map(issue => ({
      id: issue.id,
      title: issue.summary,
      description: issue.description,
      creationDate: this.dataService.formatDate(issue.creationDate),
      priority: this.toDisplayPriority(issue.priority),
      assignee: assigneeUser.name,
      assigneeImage: assigneeUser.profileImage,
      status: issue.status
    }));
    this.assignee = {
      name: assigneeUser.name,
      email: assigneeUser.email,
      profileImage: assigneeUser.profileImage,
      issuesAssigned: this.issues.length
    };
  }

  getIssues(status: IssueStatus): AssigneeIssueView[] {
    return this.issues.filter(issue => issue.status === status && this.matchesSearch(issue));
  }

  get totalAssignedIssues(): number {
    return this.issues.length;
  }

  viewIssue(issueId: number): void {
    this.router.navigate(['/assignee-issue-detail', issueId]);
  }

  logout(): void {
    this.dataService.logout();
    this.router.navigate(['/login']);
  }

  private matchesSearch(issue: AssigneeIssueView): boolean {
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

  private toDisplayPriority(priority: 'LOW' | 'MEDIUM' | 'HIGH'): DisplayPriority {
    return `${priority.charAt(0)}${priority.slice(1).toLowerCase()}` as DisplayPriority;
  }
}
