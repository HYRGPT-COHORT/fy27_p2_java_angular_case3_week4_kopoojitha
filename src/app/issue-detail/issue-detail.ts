import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppDataService } from '../core/app-data.service';
import { IssuePriority, IssueStatus, IssueType } from '../core/models';

interface IssueDetailView {
  id: number;
  summary: string;
  project: string;
  type: IssueType;
  priority: IssuePriority;
  description: string;
  assignee: string;
  tags: string;
  storyPoint: number;
  sprint: number;
  status: IssueStatus;
  createdOn: string;
  lastUpdated: string;
}

@Component({
  selector: 'app-issue-detail',
  imports: [CommonModule],
  templateUrl: './issue-detail.html',
  styleUrl: './issue-detail.css'
})
export class IssueDetail {
  issueId: number;
  owner: { name: string; email: string; projectsCreated: number; issuesCreated: number };
  issue: IssueDetailView;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private dataService: AppDataService
  ) {
    this.issueId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    const storedIssue = this.dataService.getIssue(this.issueId) ?? this.dataService.getIssues()[0];
    const project = this.dataService.getProject(storedIssue.projectId);
    const assignee = this.dataService.getUser(storedIssue.assigneeId);
    const currentOwner = this.dataService.getCurrentUser() ?? this.dataService.getUsers('PROJECT_OWNER')[0];
    const ownerProjects = this.dataService.getProjects(currentOwner.id);

    this.issue = {
      id: storedIssue.id,
      summary: storedIssue.summary,
      project: project?.name ?? 'Unknown project',
      type: storedIssue.type,
      priority: storedIssue.priority,
      description: storedIssue.description,
      assignee: assignee?.name ?? 'Unassigned',
      tags: storedIssue.tags.join(', '),
      storyPoint: storedIssue.storyPoint,
      sprint: storedIssue.sprint,
      status: storedIssue.status,
      createdOn: this.dataService.formatDate(storedIssue.creationDate),
      lastUpdated: new Date(storedIssue.lastUpdated).toLocaleString()
    };
    this.issueId = storedIssue.id;
    this.owner = {
      name: currentOwner.name,
      email: currentOwner.email,
      projectsCreated: ownerProjects.length,
      issuesCreated: ownerProjects.reduce(
        (total, ownedProject) => total + this.dataService.getIssues(ownedProject.id).length,
        0
      )
    };
  }

  editIssue(): void {
    this.router.navigate(['/edit-issue', this.issue.id]);
  }

  dashboard(): void {
    this.router.navigate(['/project-owner-dashboard']);
  }

  createProject(): void {
    this.router.navigate(['/create-project']);
  }

  createIssue(): void {
    this.router.navigate(['/create-issue']);
  }

  logout(): void {
    this.dataService.logout();
    this.router.navigate(['/login']);
  }
}
