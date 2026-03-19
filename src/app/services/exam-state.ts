import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ExamStateService {
  examInProgress = signal(false);

  startExam(): void {
    this.examInProgress.set(true);
  }

  endExam(): void {
    this.examInProgress.set(false);
  }
}