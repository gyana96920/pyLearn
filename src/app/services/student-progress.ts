import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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

  getDashboardStats(studentId: string): Observable<StudentStats> {
    return this.http.get<StudentStats>(
      `http://localhost:5000/api/students/${studentId}/dashboard`
    );
  }
}