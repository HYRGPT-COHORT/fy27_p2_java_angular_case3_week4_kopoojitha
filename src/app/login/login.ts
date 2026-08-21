import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AppDataService } from '../core/app-data.service';
import { UserRole } from '../core/models';

@Component({
  selector: 'app-login',

  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],

  templateUrl: './login.html',

  styleUrl: './login.css'
})
export class Login {

  // =========================
  // FORM VALUES
  // =========================

  email: string = '';

  password: string = '';

  role: string = '';

  authError = '';


  // =========================
  // ROUTER
  // =========================

  constructor(
    private router: Router,
    private dataService: AppDataService
  ) {}


  // =========================
  // LOGIN
  // =========================

  login(loginForm: NgForm): void {

    // If form is invalid,
    // show all validation messages

    if (loginForm.invalid) {

      loginForm.control.markAllAsTouched();

      return;
    }

    this.authError = '';
    this.dataService.login(
      this.email,
      this.password,
      this.role as UserRole
    ).subscribe({
      next: user => {
        const destination = user.role === 'PROJECT_OWNER'
          ? '/project-owner-dashboard'
          : '/assignee-dashboard';
        this.router.navigate([destination]);
      },
      error: error => {
        this.authError = error instanceof Error && error.message.startsWith('This account')
          ? error.message
          : 'Email or password is incorrect.';
      }
    });

  }

}