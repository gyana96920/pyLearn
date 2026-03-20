import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

export interface TopicProgress {
  name: string;
  completion: number;
}

export interface WeeklyProgressPoint {
  week: string;
  hours: number;
}

export interface StudentStats {
  studentName: string;
  courseProgress: number;
  lessonsCompleted: number;
  lessonsCompletedThisWeek: number;
  practiceSolved: number;
  averageAccuracy: number;
  currentLevel: string;
  nextLevel: string;
  correctAnswers: number;
  incorrectAnswers: number;
  weeklyProgress: WeeklyProgressPoint[];
  topics: TopicProgress[];
}

@Injectable({
  providedIn: 'root'
})
export class StudentProgressService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl; // ← ADDED THIS

  getDashboardStats(): Observable<StudentStats> {
    return this.http.get<{success: boolean, data: StudentStats}>(
      `${this.apiUrl}/progress/stats`
    ).pipe(
      map(response => response.data) // Extract data from response
    );
  }
}