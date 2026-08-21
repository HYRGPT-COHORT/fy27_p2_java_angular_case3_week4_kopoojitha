import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AppDataService } from '../core/app-data.service';
import { IssueStatus } from '../core/models';

interface StatusOption {
  id: number;
  label: IssueStatus;
}

interface AssigneeIssueView {
  id: number;
  title: string;
  description: string;
  creationDate: string;
  priority: 'Low' | 'Medium' | 'High';
  assignee: string;
  status: IssueStatus;
  type: string;
  tags: string;
  storyPoint: number;
  sprint: number;
  project: string;
  lastUpdated: string;
}

@Component({
  selector: 'app-assignee-issue-detail',
  imports: [CommonModule, FormsModule],
  templateUrl: './assignee-issue-detail.html',
  styleUrl: './assignee-issue-detail.css'
})
export class AssigneeIssueDetail {
  assignee: { name: string; email: string; issuesAssigned: number };
  statusOptions: StatusOption[] = [
    { id: 1, label: 'TO-DO' },
    { id: 2, label: 'DEVELOPMENT' },
    { id: 3, label: 'TESTING' },
    { id: 4, label: 'COMPLETED' }
  ];
  priorityMapping: Record<number, string> = { 1: 'LOW', 2: 'MEDIUM', 3: 'HIGH' };
  typeMapping: Record<number, string> = { 1: 'BUG', 2: 'TASK', 3: 'STORY' };
  issue: AssigneeIssueView;
  selectedStatus: IssueStatus;
  originalStatus: IssueStatus;
  isSaving = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataService: AppDataService
  ) {
    const routeId = Number(this.route.snapshot.paramMap.get('id'));
    const storedIssue = this.dataService.getIssue(routeId) ?? this.dataService.getIssues()[0];
    const currentUser = this.dataService.getCurrentUser();
    const assigneeUser = currentUser?.role === 'ASSIGNEE'
      ? currentUser
      : this.dataService.getUser(storedIssue.assigneeId) ?? this.dataService.getUsers('ASSIGNEE')[0];

    this.issue = {
      id: storedIssue.id,
      title: storedIssue.summary,
      description: storedIssue.description,
      creationDate: this.dataService.formatDate(storedIssue.creationDate),
      priority: this.toDisplayPriority(storedIssue.priority),
      assignee: this.dataService.getUser(storedIssue.assigneeId)?.name ?? 'Unassigned',
      status: storedIssue.status,
      type: storedIssue.type,
      tags: storedIssue.tags.join(', '),
      storyPoint: storedIssue.storyPoint,
      sprint: storedIssue.sprint,
      project: this.dataService.getProject(storedIssue.projectId)?.name ?? 'Unknown project',
      lastUpdated: new Date(storedIssue.lastUpdated).toLocaleString()
    };
    this.selectedStatus = storedIssue.status;
    this.originalStatus = storedIssue.status;
    this.assignee = {
      name: assigneeUser.name,
      email: assigneeUser.email,
      issuesAssigned: this.dataService.getIssues(undefined, assigneeUser.id).length
    };
  }

  statusChanged(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  get isStatusChanged(): boolean {
    return this.selectedStatus !== this.originalStatus;
  }

  saveUpdates(): void {
    if (!this.isStatusChanged || this.isSaving) {
      return;
    }

    this.isSaving = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.dataService.updateIssue(this.issue.id, { status: this.selectedStatus }).pipe(
      finalize(() => {
        this.isSaving = false;
      })
    ).subscribe({
      next: updated => {
        if (!updated) {
          this.errorMessage = 'The issue could not be updated.';
          return;
        }
        this.issue.status = updated.status;
        this.issue.lastUpdated = new Date(updated.lastUpdated).toLocaleString();
        this.originalStatus = updated.status;
        this.successMessage = 'Issue status updated successfully.';
        window.alert(this.successMessage);
      },
      error: () => {
        this.errorMessage = 'The issue could not be updated. Please try again.';
      }
    });
  }

  goToDashboard(): void {
    this.router.navigate(['/assignee-dashboard']);
  }

  logout(): void {
    this.dataService.logout();
    this.router.navigate(['/login']);
  }

  private toDisplayPriority(priority: 'LOW' | 'MEDIUM' | 'HIGH'): 'Low' | 'Medium' | 'High' {
    return `${priority.charAt(0)}${priority.slice(1).toLowerCase()}` as 'Low' | 'Medium' | 'High';
  }
}
