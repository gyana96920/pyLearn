import { TestBed } from '@angular/core/testing';

import { StudentProgress } from './student-progress';

describe('StudentProgress', () => {
  let service: StudentProgress;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentProgress);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
