import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import {
  Badge,
  ProfileResponse,
  ProfileService,
  UpdatePasswordResponse,
  UpdateProfileResponse,
  UserProfile
} from '../../services/profile';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {
  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private router = inject(Router);

  loading = signal(true);
  successMessage = signal('');
  errorMessage = signal('');

  user = signal<UserProfile>({
    id: '',
    name: '',
    email: ''
  });

  badges = signal<Badge[]>([]);

  newEmail = '';
  currentPassword = '';
  newPassword = '';
  showCurrentPassword = false;
  showNewPassword = false;

  constructor() {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.clearMessages();

    this.profileService.getProfile().subscribe({
      next: (response: ProfileResponse) => {
        this.user.set(response.user);
        this.badges.set(response.badges);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.errorMessage.set(
          err?.error?.message || 'Failed to load profile data from backend.'
        );
        this.loading.set(false);
      }
    });
  }

  saveProfile(): void {
    this.clearMessages();

    const name = this.user().name.trim();

    if (!name) {
      this.errorMessage.set('Name cannot be empty.');
      return;
    }

    this.profileService.updateProfile({ name }).subscribe({
      next: (response: UpdateProfileResponse) => {
        this.user.set(response.user);
        this.successMessage.set(response.message || 'Profile updated successfully.');
      },
      error: (err: any) => {
        this.errorMessage.set(err?.error?.message || 'Failed to update profile.');
      }
    });
  }

  updateEmail(): void {
    this.clearMessages();

    if (!this.newEmail.trim()) {
      this.errorMessage.set('Please enter a new email.');
      return;
    }

    this.profileService.updateEmail({ email: this.newEmail.trim() }).subscribe({
      next: (response: UpdateProfileResponse) => {
        this.user.set(response.user);
        this.newEmail = '';
        this.successMessage.set(response.message || 'Email updated successfully.');
      },
      error: (err: any) => {
        this.errorMessage.set(err?.error?.message || 'Failed to update email.');
      }
    });
  }

  updatePassword(): void {
    this.clearMessages();

    if (!this.currentPassword.trim() || !this.newPassword.trim()) {
      this.errorMessage.set('Please fill in both password fields.');
      return;
    }

    if (this.newPassword.length < 6) {
      this.errorMessage.set('New password must be at least 6 characters long.');
      return;
    }

    this.profileService.updatePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword
    }).subscribe({
      next: (response: UpdatePasswordResponse) => {
        this.currentPassword = '';
        this.newPassword = '';
        this.successMessage.set(response.message || 'Password changed successfully.');
      },
      error: (err: any) => {
        this.errorMessage.set(err?.error?.message || 'Failed to change password.');
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  clearMessages(): void {
    this.successMessage.set('');
    this.errorMessage.set('');
  }
}