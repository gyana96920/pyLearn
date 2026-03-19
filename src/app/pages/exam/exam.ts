import { CommonModule } from '@angular/common';
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExamStateService } from '../../services/exam-state';
import { ExamCanDeactivate } from '../../exam-exit.guard';

type QuestionType = 'mcq' | 'code';

interface ExamQuestion {
  id: number;
  type: QuestionType;
  question: string;
  options?: string[];
  correctAnswer?: string;
  expectedCodeAnswer?: string;
  marks: number;
}

interface ExamResult {
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  passStatus: string;
}

@Component({
  selector: 'app-exam',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './exam.html',
  styleUrl: './exam.css'
})
export class Exam implements OnDestroy, ExamCanDeactivate {
  private examState = inject(ExamStateService);

  examStarted = signal(false);
  examSubmitted = signal(false);
  currentQuestionIndex = signal(0);

  durationInSeconds = 30 * 60;
  timeLeft = signal(this.durationInSeconds);
  timerInterval: any;

  questions = signal<ExamQuestion[]>([
    {
      id: 1,
      type: 'mcq',
      question: 'Which function is used to display output in Python?',
      options: ['input()', 'print()', 'len()', 'range()'],
      correctAnswer: 'print()',
      marks: 2
    },
    {
      id: 2,
      type: 'mcq',
      question: 'What is the correct data type of [1, 2, 3] in Python?',
      options: ['Tuple', 'Dictionary', 'List', 'Set'],
      correctAnswer: 'List',
      marks: 2
    },
    {
      id: 3,
      type: 'mcq',
      question: 'Which loop is commonly used when the number of iterations is known?',
      options: ['while loop', 'for loop', 'do while loop', 'foreach loop'],
      correctAnswer: 'for loop',
      marks: 2
    },
    {
      id: 4,
      type: 'mcq',
      question: 'What is the output of len("Python")?',
      options: ['5', '6', '7', 'Error'],
      correctAnswer: '6',
      marks: 2
    },
    {
      id: 5,
      type: 'mcq',
      question: 'Which keyword is used to define a function in Python?',
      options: ['func', 'define', 'def', 'function'],
      correctAnswer: 'def',
      marks: 2
    },
    {
      id: 6,
      type: 'mcq',
      question: 'Which of the following is used to take input from the user?',
      options: ['scan()', 'input()', 'read()', 'get()'],
      correctAnswer: 'input()',
      marks: 2
    },
    {
      id: 7,
      type: 'mcq',
      question: 'What is the output of 10 % 3?',
      options: ['3', '1', '0', '10'],
      correctAnswer: '1',
      marks: 2
    },
    {
      id: 8,
      type: 'mcq',
      question: 'Which statement is used for decision making in Python?',
      options: ['switch', 'for', 'if', 'case'],
      correctAnswer: 'if',
      marks: 2
    },
    {
      id: 9,
      type: 'mcq',
      question: 'Which collection stores key-value pairs?',
      options: ['List', 'Tuple', 'Dictionary', 'String'],
      correctAnswer: 'Dictionary',
      marks: 2
    },
    {
      id: 10,
      type: 'mcq',
      question: 'Which of these is immutable in Python?',
      options: ['List', 'Set', 'Dictionary', 'Tuple'],
      correctAnswer: 'Tuple',
      marks: 2
    },
    {
      id: 11,
      type: 'code',
      question: 'Write a Python program to print numbers from 1 to 5 using a loop.',
      expectedCodeAnswer: 'for i in range(1, 6): print(i)',
      marks: 5
    },
    {
      id: 12,
      type: 'code',
      question: 'Write a Python function that returns the square of a number.',
      expectedCodeAnswer: 'def square(n): return n * n',
      marks: 5
    }
  ]);

  selectedAnswers = signal<Record<number, string>>({});
  codeAnswers = signal<Record<number, string>>({});
  reviewMarked = signal<number[]>([]);

  totalMarks = computed(() =>
    this.questions().reduce((sum, question) => sum + question.marks, 0)
  );

  currentQuestion = computed(() => this.questions()[this.currentQuestionIndex()]);

  answeredCount = computed(() => {
    let count = 0;

    for (const question of this.questions()) {
      if (question.type === 'mcq' && this.selectedAnswers()[question.id]) {
        count++;
      }

      if (question.type === 'code' && this.codeAnswers()[question.id]?.trim()) {
        count++;
      }
    }

    return count;
  });

  formattedTime = computed(() => {
    const minutes = Math.floor(this.timeLeft() / 60);
    const seconds = this.timeLeft() % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  });

  result = signal<ExamResult | null>(null);

  startExam(): void {
    this.examStarted.set(true);
    this.examSubmitted.set(false);
    this.currentQuestionIndex.set(0);
    this.timeLeft.set(this.durationInSeconds);
    this.examState.startExam();

    this.timerInterval = setInterval(() => {
      if (this.timeLeft() > 0) {
        this.timeLeft.update((value) => value - 1);
      } else {
        this.submitExam();
      }
    }, 1000);
  }

  selectOption(questionId: number, option: string): void {
    this.selectedAnswers.update((answers) => ({
      ...answers,
      [questionId]: option
    }));
  }

  updateCodeAnswer(questionId: number, value: string): void {
    this.codeAnswers.update((answers) => ({
      ...answers,
      [questionId]: value
    }));
  }

  goToQuestion(index: number): void {
    this.currentQuestionIndex.set(index);
  }

  nextQuestion(): void {
    if (this.currentQuestionIndex() < this.questions().length - 1) {
      this.currentQuestionIndex.update((value) => value + 1);
    }
  }

  previousQuestion(): void {
    if (this.currentQuestionIndex() > 0) {
      this.currentQuestionIndex.update((value) => value - 1);
    }
  }

  toggleReview(questionId: number): void {
    if (this.reviewMarked().includes(questionId)) {
      this.reviewMarked.set(this.reviewMarked().filter((id) => id !== questionId));
    } else {
      this.reviewMarked.set([...this.reviewMarked(), questionId]);
    }
  }

  isMarkedForReview(questionId: number): boolean {
    return this.reviewMarked().includes(questionId);
  }

  isAnswered(question: ExamQuestion): boolean {
    if (question.type === 'mcq') {
      return !!this.selectedAnswers()[question.id];
    }

    return !!this.codeAnswers()[question.id]?.trim();
  }

  submitExam(): void {
    clearInterval(this.timerInterval);

    let correctAnswers = 0;
    let obtainedMarks = 0;

    for (const question of this.questions()) {
      if (question.type === 'mcq') {
        const selected = this.selectedAnswers()[question.id];
        if (selected && selected === question.correctAnswer) {
          correctAnswers++;
          obtainedMarks += question.marks;
        }
      }

      if (question.type === 'code') {
        const answer = this.codeAnswers()[question.id]?.trim().toLowerCase() || '';
        const expected = question.expectedCodeAnswer?.trim().toLowerCase() || '';

        if (answer && expected && answer.includes(expected)) {
          correctAnswers++;
          obtainedMarks += question.marks;
        }
      }
    }

    const totalQuestions = this.questions().length;
    const answeredQuestions = this.answeredCount();
    const wrongAnswers = answeredQuestions - correctAnswers;
    const totalMarks = this.totalMarks();
    const percentage = Number(((obtainedMarks / totalMarks) * 100).toFixed(2));

    this.result.set({
      totalQuestions,
      answeredQuestions,
      correctAnswers,
      wrongAnswers,
      totalMarks,
      obtainedMarks,
      percentage,
      passStatus: percentage >= 40 ? 'Pass' : 'Fail'
    });

    this.examSubmitted.set(true);
    this.examStarted.set(false);
    this.examState.endExam();
  }

  restartExam(): void {
    clearInterval(this.timerInterval);
    this.selectedAnswers.set({});
    this.codeAnswers.set({});
    this.reviewMarked.set([]);
    this.result.set(null);
    this.examSubmitted.set(false);
    this.examStarted.set(false);
    this.currentQuestionIndex.set(0);
    this.timeLeft.set(this.durationInSeconds);
    this.examState.endExam();
  }

  canExitExam(): boolean {
    return !this.examStarted() || this.examSubmitted();
  }

  ngOnDestroy(): void {
    clearInterval(this.timerInterval);

    if (!this.examStarted() || this.examSubmitted()) {
      this.examState.endExam();
    }
  }
}