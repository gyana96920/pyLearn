import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ExamStateService } from '../../services/exam-state';

@Component({
  selector: 'app-app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.css'
})
export class AppLayout {
  private router = inject(Router);
  private examState = inject(ExamStateService);

  darkMode = signal(false);
  examInProgress = computed(() => this.examState.examInProgress());

  toggleTheme() {
    this.darkMode.update(value => !value);
  }

  goToDashboard() {
    if (this.examInProgress()) {
      return;
    }

    this.router.navigate(['/dashboard']);
  }
}