import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AppDataService } from '../core/app-data.service';
import { UserRole } from '../core/models';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {
  serverError = '';
  isSubmitting = false;

  signupForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private dataService: AppDataService
  ) {
    this.signupForm = this.formBuilder.nonNullable.group({
      name: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/)
      ]],
      profileImage: ['', [Validators.required, Validators.pattern(/^https?:\/\/[^\s]+$/i)]],
      role: ['', Validators.required]
    });
  }

  get name() { return this.signupForm.controls['name']; }
  get email() { return this.signupForm.controls['email']; }
  get password() { return this.signupForm.controls['password']; }
  get profileImage() { return this.signupForm.controls['profileImage']; }
  get role() { return this.signupForm.controls['role']; }

  signup(): void {
    this.serverError = '';
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const value = this.signupForm.getRawValue();
    this.dataService.signup({
      name: value.name.trim(),
      email: value.email,
      password: value.password,
      profileImage: value.profileImage,
      role: value.role as UserRole
    }).pipe(
      finalize(() => {
        this.isSubmitting = false;
      })
    ).subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.serverError = 'Account creation failed. The email may already exist.';
      }
    });
  }
}
