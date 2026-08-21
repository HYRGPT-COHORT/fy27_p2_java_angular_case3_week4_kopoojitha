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
import { AppDataService as DataService, Project } from '../core';

interface ProjectOwner {
  id: number;
  name: string;
}

@Component({
  selector: 'app-create-project',
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './create-project.html',
  styleUrl: './create-project.css'
})
export class CreateProject {

  // =============================
  // LOGGED-IN USER DETAILS
  // =============================

  owner = {
    name: 'Jack Finn',
    email: 'jack.finn@gmail.com',
    projectsCreated: 3,
    issuesCreated: 17
  };


  // =============================
  // PROJECT OWNER DROPDOWN
  // =============================

  projectOwners: ProjectOwner[];


  // =============================
  // FORM
  // =============================

  projectForm: FormGroup;

  isSubmitting = false;

  successMessage = '';

  serverError = '';


  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private dataService: DataService
  ) {

    this.projectOwners = this.dataService.getUsers('PROJECT_OWNER');

    const currentUser = this.dataService.getCurrentUser();
    const currentOwner = currentUser?.role === 'PROJECT_OWNER'
      ? currentUser
      : this.dataService.getUsers('PROJECT_OWNER')[0];
    const ownedProjects = this.dataService.getProjects(currentOwner.id);
    this.owner = {
      name: currentOwner.name,
      email: currentOwner.email,
      projectsCreated: ownedProjects.length,
      issuesCreated: ownedProjects.reduce(
        (total: number, project: Project) => total + this.dataService.getIssues(project.id).length,
        0
      )
    };

    this.projectForm = this.formBuilder.group(
      {

        projectName: [
          '',
          [
            Validators.required,
            Validators.maxLength(150),

            // Allows:
            // letters
            // numbers
            // spaces
            // hyphen
            // slash
            // dot
            Validators.pattern(/^[a-zA-Z0-9\s\-\/.]+$/)
          ]
        ],

        projectOwner: [
          '',
          Validators.required
        ],

        startDate: [
          '',
          Validators.required
        ],

        endDate: [
          '',
          Validators.required
        ]

      },

      {
        validators: this.dateValidator
      }

    );

  }


  // =============================
  // DATE VALIDATION
  // =============================

  dateValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const startDate =
      control.get('startDate')?.value;

    const endDate =
      control.get('endDate')?.value;


    if (!startDate || !endDate) {
      return null;
    }


    const start =
      new Date(startDate);

    const end =
      new Date(endDate);


    if (end < start) {

      return {
        endDateBeforeStartDate: true
      };

    }

    return null;
  }


  // =============================
  // FORM FIELD GETTERS
  // =============================

  get projectName() {

    return this.projectForm.get(
      'projectName'
    );

  }


  get projectOwner() {

    return this.projectForm.get(
      'projectOwner'
    );

  }


  get startDate() {

    return this.projectForm.get(
      'startDate'
    );

  }


  get endDate() {

    return this.projectForm.get(
      'endDate'
    );

  }


  // =============================
  // CREATE PROJECT
  // =============================

  createProject(): void {

    this.successMessage = '';

    this.serverError = '';


    if (this.projectForm.invalid) {

      this.projectForm.markAllAsTouched();

      return;

    }


    this.isSubmitting = true;

    const formValue = this.projectForm.getRawValue();
    this.dataService.createProject({
      name: formValue.projectName,
      ownerId: Number(formValue.projectOwner),
      startDate: formValue.startDate,
      endDate: formValue.endDate
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.successMessage = 'Project created successfully.';
        this.router.navigate(['/project-owner-dashboard']);
      },
      error: () => {
        this.isSubmitting = false;
        this.serverError = 'Project creation failed. Please verify the owner and dates.';
      }
    });

  }


  // =============================
  // RESET FORM
  // =============================

  resetForm(): void {

    this.projectForm.reset({

      projectName: '',

      projectOwner: '',

      startDate: '',

      endDate: ''

    });


    this.successMessage = '';

    this.serverError = '';

    this.isSubmitting = false;

  }


  // =============================
  // PROJECT DASHBOARD
  // =============================

  goToDashboard(): void {

    this.router.navigate([
      '/project-owner-dashboard'
    ]);

  }


  // =============================
  // CREATE ISSUE
  // =============================

  createIssue(): void {

    this.router.navigate([
      '/create-issue'
    ]);

  }


  // =============================
  // LOGOUT
  // =============================

  logout(): void {

    this.dataService.logout();

    this.router.navigate([
      '/login'
    ]);

  }

}