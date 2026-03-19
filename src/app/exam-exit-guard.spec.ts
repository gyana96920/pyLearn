import { TestBed } from '@angular/core/testing';
import { examExitGuard, ExamCanDeactivate } from './exam-exit.guard';

describe('examExitGuard', () => {
  const executeGuard = (component: ExamCanDeactivate) =>
    TestBed.runInInjectionContext(() =>
      examExitGuard(component, {} as any, {} as any, {} as any)
    );

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should allow exit when canExitExam returns true', () => {
    const mockComponent: ExamCanDeactivate = {
      canExitExam: () => true
    };

    expect(executeGuard(mockComponent)).toBeTruthy();
  });

  it('should block exit when canExitExam returns false', () => {
    const mockComponent: ExamCanDeactivate = {
      canExitExam: () => false
    };

    expect(executeGuard(mockComponent)).toBeFalsy();
  });
});