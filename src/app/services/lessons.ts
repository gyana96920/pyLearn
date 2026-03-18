import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Lesson {
  _id: string;
  title: string;
  description: string;
  content: string;
  examples: string[];
}

@Injectable({
  providedIn: 'root'
})
export class LessonsService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:5000/api/lessons';

  getLessons(): Observable<Lesson[]> {
    return this.http.get<Lesson[]>(this.baseUrl);
  }

  getLessonById(id: string): Observable<Lesson> {
    return this.http.get<Lesson>(`${this.baseUrl}/${id}`);
  }
}