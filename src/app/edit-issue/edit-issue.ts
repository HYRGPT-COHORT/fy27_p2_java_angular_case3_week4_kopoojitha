import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppDataService } from '../core/app-data.service';
import { IssuePriority, IssueStatus, IssueType } from '../core/models';

interface EditableIssue {
  summary: string;
  project: string;
  type: IssueType;
  priority: IssuePriority;
  description: string;
  assignee: string;
  tags: string;
  sprint: number;
  storyPoint: number;
  status: IssueStatus;
}

@Component({
  selector: 'app-edit-issue',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-issue.html',
  styleUrl: './edit-issue.css'
})
export class EditIssue {
  owner: { name: string; email: string; projectsCreated: number; issuesCreated: number };
  projects: string[];
  types: IssueType[] = ['BUG', 'TASK', 'STORY'];
  priorities: IssuePriority[] = ['LOW', 'MEDIUM', 'HIGH'];
  assignees: string[];
  statuses: IssueStatus[] = ['TO-DO', 'DEVELOPMENT', 'TESTING', 'COMPLETED'];
  issueId: number;
  issueForm: FormGroup;
  isSubmitting = false;
  originalIssue: EditableIssue;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private dataService: AppDataService
  ) {
    this.issueId = Number(this.route.snapshot.paramMap.get('id'));
    const issue = this.dataService.getIssue(this.issueId) ?? this.dataService.getIssues()[0];
    const currentOwner = this.dataService.getCurrentUser() ?? this.dataService.getUsers('PROJECT_OWNER')[0];
    const ownerProjects = this.dataService.getProjects(currentOwner.id);
    this.issueId = issue.id;
    this.projects = ownerProjects.map(project => project.name);
    this.assignees = this.dataService.getUsers('ASSIGNEE').map(assignee => assignee.name);
    this.owner = {
      name: currentOwner.name,
      email: currentOwner.email,
      projectsCreated: ownerProjects.length,
      issuesCreated: ownerProjects.reduce(
        (total, project) => total + this.dataService.getIssues(project.id).length,
        0
      )
    };
    this.originalIssue = {
      summary: issue.summary,
      project: this.dataService.getProject(issue.projectId)?.name ?? '',
      type: issue.type,
      priority: issue.priority,
      description: issue.description,
      assignee: this.dataService.getUser(issue.assigneeId)?.name ?? '',
      tags: issue.tags.join(', '),
      sprint: issue.sprint,
      storyPoint: issue.storyPoint,
      status: issue.status
    };
    this.issueForm = this.formBuilder.group({
      summary: [this.originalIssue.summary, [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      project: [this.originalIssue.project, Validators.required],
      type: [this.originalIssue.type, Validators.required],
      priority: [this.originalIssue.priority, Validators.required],
      description: [this.originalIssue.description, [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      assignee: [this.originalIssue.assignee, Validators.required],
      tags: [this.originalIssue.tags, Validators.maxLength(100)],
      sprint: [this.originalIssue.sprint, [Validators.required, Validators.pattern(/^[1-9][0-9]*$/)]],
      storyPoint: [this.originalIssue.storyPoint, [Validators.required, this.primeNumberValidator]],
      status: [this.originalIssue.status, Validators.required]
    });
  }

  primeNumberValidator(control: AbstractControl): ValidationErrors | null {
    const value = Number(control.value);
    if (!Number.isInteger(value) || value < 2) {
      return { notPrime: true };
    }
    for (let divisor = 2; divisor <= Math.sqrt(value); divisor++) {
      if (value % divisor === 0) {
        return { notPrime: true };
      }
    }
    return null;
  }

  updateIssue(): void {
    if (this.issueForm.invalid) {
      this.issueForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const value = this.issueForm.getRawValue();
    const project = this.dataService.getProjects().find(candidate => candidate.name === value.project);
    const assignee = this.dataService.getUsers('ASSIGNEE').find(candidate => candidate.name === value.assignee);
    if (!project || !assignee) {
      this.isSubmitting = false;
      return;
    }

    this.dataService.updateIssue(this.issueId, {
      summary: value.summary,
      projectId: project.id,
      type: value.type as IssueType,
      priority: value.priority as IssuePriority,
      description: value.description,
      assigneeId: assignee.id,
      tags: String(value.tags ?? '').split(',').map(tag => tag.trim()).filter(Boolean),
      sprint: Number(value.sprint),
      storyPoint: Number(value.storyPoint),
      status: value.status as IssueStatus
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/issue-detail', this.issueId]);
      },
      error: () => {
        this.isSubmitting = false;
      }
    });
  }

  resetForm(): void {
    this.issueForm.reset(this.originalIssue);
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
