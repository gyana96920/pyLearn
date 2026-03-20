import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Lesson {
  _id: string;
  title: string;
  description: string;
  content: string;
  examples: string[];
  courseId?: any;
  order?: number;
  duration?: number;
  isFree?: boolean;
}

interface LessonsResponse {
  success: boolean;
  count: number;
  data: { lessons: Lesson[] };
}

interface LessonResponse {
  success: boolean;
  data: { lesson: Lesson };
}

@Injectable({
  providedIn: 'root'
})
export class LessonsService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getLessons(): Observable<Lesson[]> {
    return this.http.get<LessonsResponse>(`${this.apiUrl}/lessons`).pipe(
      map(response => response.data.lessons)
    );
  }

  getLessonById(id: string): Observable<Lesson> {
    return this.http.get<LessonResponse>(`${this.apiUrl}/lessons/${id}`).pipe(
      map(response => response.data.lesson)
    );
  }
}