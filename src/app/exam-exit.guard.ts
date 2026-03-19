import { CanDeactivateFn } from '@angular/router';

export interface ExamCanDeactivate {
  canExitExam: () => boolean;
}

export const examExitGuard: CanDeactivateFn<ExamCanDeactivate> = (component) => {
  return component.canExitExam();
};