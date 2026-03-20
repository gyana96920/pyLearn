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
    this.progressService.getDashboardStats().subscribe({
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
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#94a3b8' } }
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(255,255,255,0.05)' }
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(255,255,255,0.05)' },
        min: 0
      }
    }
  };

  doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { labels: { color: '#94a3b8' } }
    }
  };


  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { labels: { color: '#94a3b8' } }
    },
    scales: {
      x: {
        min: 0,
        max: 100,
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(255,255,255,0.05)' }
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(255,255,255,0.05)' }
      }
    }
  }
};