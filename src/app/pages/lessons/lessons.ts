import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LessonsService, Lesson } from '../../services/lessons';

@Component({
  selector: 'app-lessons',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lessons.html',
  styleUrl: './lessons.css'
})
export class Lessons {
  private lessonsService = inject(LessonsService);

  lessons = signal<Lesson[]>([]);
  selectedLesson = signal<Lesson | null>(null);
  loading = signal(true);
  error = signal('');
  searchTerm = signal('');

  constructor() {
    this.loadLessons();
  }

  loadLessons() {
    this.loading.set(true);
    this.error.set('');

    this.lessonsService.getLessons().subscribe({
      next: (data: Lesson[]) => {
        this.lessons.set(data);
        if (data.length > 0) {
          this.selectedLesson.set(data[0]);
        }
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load lessons from the database.');
        this.loading.set(false);
      }
    });
  }

  updateSearch(value: string) {
    this.searchTerm.set(value);
  }

  filteredLessons = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) {
      return this.lessons();
    }

    return this.lessons().filter((lesson) =>
      lesson.title.toLowerCase().includes(term) ||
      lesson.description.toLowerCase().includes(term) ||
      lesson.content.toLowerCase().includes(term)
    );
  });

  openLesson(lesson: Lesson) {
    this.selectedLesson.set(lesson);
  }
}