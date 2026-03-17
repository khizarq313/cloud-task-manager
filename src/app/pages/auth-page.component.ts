import { CommonModule } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-auth-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss'
})
export class AuthPageComponent {
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly confirmPassword = signal('');
  protected readonly isRegisterMode = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal('');

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      if (this.authService.currentUser()) {
        void this.router.navigateByUrl('/tasks');
      }
    });
  }

  protected toggleMode(): void {
    this.isRegisterMode.update((value) => !value);
    this.errorMessage.set('');
  }

  protected async submit(): Promise<void> {
    this.errorMessage.set('');

    if (!this.email().trim() || !this.password().trim()) {
      this.errorMessage.set('Email and password are required.');
      return;
    }

    if (this.password().length < 6) {
      this.errorMessage.set('Firebase requires a password with at least 6 characters.');
      return;
    }

    if (this.isRegisterMode() && this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    this.isSubmitting.set(true);

    try {
      if (this.isRegisterMode()) {
        await this.authService.signUp(this.email().trim(), this.password().trim());
      } else {
        await this.authService.signIn(this.email().trim(), this.password().trim());
      }

      await this.router.navigateByUrl('/tasks');
    } catch (error: unknown) {
      this.errorMessage.set(this.getReadableError(error));
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private getReadableError(error: unknown): string {
    const message = error instanceof Error ? error.message : 'Authentication failed.';

    if (message.includes('auth/invalid-credential')) {
      return 'Incorrect email or password.';
    }

    if (message.includes('auth/email-already-in-use')) {
      return 'This email is already registered.';
    }

    if (message.includes('auth/network-request-failed')) {
      return 'Network error. Check your internet connection and try again.';
    }

    return message;
  }
}
