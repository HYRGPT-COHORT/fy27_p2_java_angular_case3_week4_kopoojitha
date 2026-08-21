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
import { Router } from '@angular/router';
import { AppDataService } from '../core/app-data.service';
import { IssuePriority, IssueStatus, IssueType } from '../core/models';

@Component({
  selector: 'app-create-issue',
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './create-issue.html',
  styleUrl: './create-issue.css'
})
export class CreateIssue {

  owner = {
    name: 'Jack Finn',
    email: 'jack@xyz.com',
    projectsCreated: 3,
    issuesCreated: 17
  };

  projects: string[];

  issueTypes = [
    'BUG',
    'TASK',
    'STORY'
  ];

  priorities = [
    'LOW',
    'MEDIUM',
    'HIGH'
  ];

  assignees: string[];

  statuses = [
    'TO-DO',
    'DEVELOPMENT',
    'TESTING',
    'COMPLETED'
  ];

  createIssueForm: FormGroup;

  isSubmitting = false;

  successMessage = '';

  serverError = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private dataService: AppDataService
  ) {

    const currentOwner = this.dataService.getCurrentUser() ?? this.dataService.getUsers('PROJECT_OWNER')[0];
    const ownerProjects = this.dataService.getProjects(currentOwner.id);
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

    this.createIssueForm = this.formBuilder.group({

      summary: [
        '',
        [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(150),
          Validators.pattern(/^[a-zA-Z0-9\s\-\/|.]+$/)
        ]
      ],

      project: [
        '',
        Validators.required
      ],

      type: [
        '',
        Validators.required
      ],

      priority: [
        '',
        Validators.required
      ],

      description: [
        '',
        [
          Validators.required,
          Validators.maxLength(500)
        ]
      ],

      assignee: [
        '',
        Validators.required
      ],

      tags: [
        '',
        Validators.maxLength(100)
      ],

      storyPoint: [
        '',
        [
          Validators.required,
          this.primeNumberValidator
        ]
      ],

      sprint: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[1-9][0-9]*$/)
        ]
      ],

      status: [
        '',
        Validators.required
      ]

    });

  }


  primeNumberValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    if (
      control.value === null ||
      control.value === ''
    ) {
      return null;
    }

    const value = Number(control.value);

    if (
      !Number.isInteger(value) ||
      value < 2
    ) {
      return {
        notPrime: true
      };
    }

    for (
      let i = 2;
      i <= Math.sqrt(value);
      i++
    ) {

      if (value % i === 0) {

        return {
          notPrime: true
        };

      }

    }

    return null;
  }


  get summary() {
    return this.createIssueForm.get('summary');
  }

  get project() {
    return this.createIssueForm.get('project');
  }

  get type() {
    return this.createIssueForm.get('type');
  }

  get priority() {
    return this.createIssueForm.get('priority');
  }

  get description() {
    return this.createIssueForm.get('description');
  }

  get assignee() {
    return this.createIssueForm.get('assignee');
  }

  get tags() {
    return this.createIssueForm.get('tags');
  }

  get storyPoint() {
    return this.createIssueForm.get('storyPoint');
  }

  get sprint() {
    return this.createIssueForm.get('sprint');
  }

  get status() {
    return this.createIssueForm.get('status');
  }


  createIssue(): void {

    this.successMessage = '';
    this.serverError = '';

    if (this.createIssueForm.invalid) {

      this.createIssueForm.markAllAsTouched();

      return;
    }

    this.isSubmitting = true;

    const value = this.createIssueForm.getRawValue();
    const project = this.dataService.getProjects().find(candidate => candidate.name === value.project);
    const assignee = this.dataService.getUsers('ASSIGNEE').find(candidate => candidate.name === value.assignee);

    if (!project || !assignee) {
      this.isSubmitting = false;
      this.serverError = 'The selected project or assignee is no longer available.';
      return;
    }

    this.dataService.createIssue({
      summary: value.summary,
      projectId: project.id,
      type: value.type as IssueType,
      priority: value.priority as IssuePriority,
      description: value.description ?? '',
      assigneeId: assignee.id,
      tags: String(value.tags ?? '').split(',').map(tag => tag.trim()).filter(Boolean),
      storyPoint: Number(value.storyPoint),
      sprint: Number(value.sprint),
      status: value.status as IssueStatus
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.successMessage = 'Issue created successfully.';
        this.router.navigate(['/project-owner-dashboard']);
      },
      error: () => {
        this.isSubmitting = false;
        this.serverError = 'Issue creation failed. Please verify all selected values.';
      }
    });

  }


  resetForm(): void {

    this.createIssueForm.reset();

    this.successMessage = '';

    this.serverError = '';

  }


  goToDashboard(): void {

    this.router.navigate([
      '/project-owner-dashboard'
    ]);

  }


  goToCreateProject(): void {

    this.router.navigate([
      '/create-project'
    ]);

  }


  logout(): void {

    this.dataService.logout();

    this.router.navigate([
      '/login'
    ]);

  }

}