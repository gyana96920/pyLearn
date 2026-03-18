import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { StudentProgressService, StudentStats } from '../../services/student-progress';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  private progressService = inject(StudentProgressService);

  stats = signal<StudentStats | null>(null);
  loading = signal(true);
  error = signal('');

  constructor() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    const studentId = '123';

    this.progressService.getDashboardStats(studentId).subscribe({
      next: (data: StudentStats) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load dashboard data.');
        this.loading.set(false);
      }
    });
  }

  lineChartData = computed<ChartConfiguration<'line'>['data']>(() => ({
    labels: this.stats()?.weeklyProgress.map((item) => item.week) ?? [],
    datasets: [
      {
        label: 'Learning Progress',
        data: this.stats()?.weeklyProgress.map((item) => item.hours) ?? [],
        tension: 0.3,
        fill: false
      }
    ]
  }));

  doughnutChartData = computed<ChartConfiguration<'doughnut'>['data']>(() => ({
    labels: ['Correct', 'Incorrect'],
    datasets: [
      {
        data: this.stats()
          ? [this.stats()!.correctAnswers, this.stats()!.incorrectAnswers]
          : [],
        hoverOffset: 0
      }
    ]
  }));

  barChartData = computed<ChartConfiguration<'bar'>['data']>(() => ({
    labels: this.stats()?.topics.map((item) => item.name) ?? [],
    datasets: [
      {
        label: 'Completion %',
        data: this.stats()?.topics.map((item) => item.completion) ?? []
      }
    ]
  }));

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false
  };

  doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    animation: {
      duration: 0
    }
  };

  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    scales: {
      x: {
        min: 0,
        max: 100
      }
    }
  };
}