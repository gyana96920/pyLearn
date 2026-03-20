import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  showPassword = false;
  loading = signal(false);
  error = signal('');

  onLogin() {
    this.error.set('');

    if (!this.email || !this.password) {
      this.error.set('Please enter email and password.');
      return;
    }

    this.loading.set(true);

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err?.error?.message || 'Login failed. Check your credentials or backend connection.'
        );
      }
    });
  }

  demoLogin() {
    localStorage.setItem('token', 'demo-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'demo-user',
        name: 'Demo User',
        email: 'demo@pylearn.com'
      })
    );
    this.error.set('');
    this.router.navigate(['/dashboard']);
  }
}