import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<any>;
  }
}

interface PracticeLevel {
  name: string;
  topic: string;
  count: number;
}

interface TestCase {
  input: string;
  expectedOutput: string;
}

interface PracticeQuestion {
  id: string;
  level: string;
  topic: string;
  title: string;
  statement: string;
  exampleInput: string;
  exampleOutput: string;
  hint: string;
  testCases: TestCase[];
}

@Component({
  selector: 'app-practice',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './practice.html',
  styleUrl: './practice.css'
})
export class Practice {
  levels: PracticeLevel[] = [
    { name: 'Beginner', topic: 'variables, print', count: 3 },
    { name: 'Basic', topic: 'loops', count: 3 },
    { name: 'Intermediate', topic: 'functions', count: 2 },
    { name: 'Advanced', topic: 'lists', count: 1 },
    { name: 'Expert', topic: 'recursion', count: 1 }
  ];

  questions: PracticeQuestion[] = [
    {
      id: 'b1',
      level: 'Beginner',
      topic: 'Variables, Print',
      title: 'Print Hello PyLearn',
      statement: 'Write a program to print exactly: Hello PyLearn',
      exampleInput: 'No input',
      exampleOutput: 'Hello PyLearn',
      hint: 'Use the print() function.',
      testCases: [
        { input: '', expectedOutput: 'Hello PyLearn' }
      ]
    },
    {
      id: 'b2',
      level: 'Beginner',
      topic: 'Variables, Print',
      title: 'Add Two Variables',
      statement: 'Store 10 and 20 in two variables and print their sum.',
      exampleInput: 'No input',
      exampleOutput: '30',
      hint: 'Create two variables and add them.',
      testCases: [
        { input: '', expectedOutput: '30' }
      ]
    },
    {
      id: 'b3',
      level: 'Beginner',
      topic: 'Variables, Print',
      title: 'Greet the User',
      statement: 'Read a name and print: Hello, <name>!',
      exampleInput: 'Shreya',
      exampleOutput: 'Hello, Shreya!',
      hint: 'Use input() and string concatenation.',
      testCases: [
        { input: 'Shreya', expectedOutput: 'Hello, Shreya!' },
        { input: 'Aman', expectedOutput: 'Hello, Aman!' }
      ]
    },
    {
      id: 'ba1',
      level: 'Basic',
      topic: 'Loops',
      title: 'Print 1 to 5',
      statement: 'Use a loop to print numbers from 1 to 5 separated by spaces.',
      exampleInput: 'No input',
      exampleOutput: '1 2 3 4 5',
      hint: 'Use range(1, 6).',
      testCases: [
        { input: '', expectedOutput: '1 2 3 4 5' }
      ]
    },
    {
      id: 'ba2',
      level: 'Basic',
      topic: 'Loops',
      title: 'Sum from 1 to n',
      statement: 'Read n and print the sum of numbers from 1 to n.',
      exampleInput: '5',
      exampleOutput: '15',
      hint: 'Keep adding each number in a loop.',
      testCases: [
        { input: '5', expectedOutput: '15' },
        { input: '10', expectedOutput: '55' }
      ]
    },
    {
      id: 'ba3',
      level: 'Basic',
      topic: 'Loops',
      title: 'Print Even Numbers',
      statement: 'Use a loop to print even numbers from 2 to 10 separated by spaces.',
      exampleInput: 'No input',
      exampleOutput: '2 4 6 8 10',
      hint: 'Use step = 2 in range().',
      testCases: [
        { input: '', expectedOutput: '2 4 6 8 10' }
      ]
    },
    {
      id: 'i1',
      level: 'Intermediate',
      topic: 'Functions',
      title: 'Square Function',
      statement: 'Define a function square(n) and print the square of the input number.',
      exampleInput: '4',
      exampleOutput: '16',
      hint: 'Return n * n from the function.',
      testCases: [
        { input: '4', expectedOutput: '16' },
        { input: '7', expectedOutput: '49' }
      ]
    },
    {
      id: 'i2',
      level: 'Intermediate',
      topic: 'Functions',
      title: 'Factorial Function',
      statement: 'Define a function factorial(n) and print the factorial of the input number.',
      exampleInput: '5',
      exampleOutput: '120',
      hint: 'Multiply all numbers from 1 to n.',
      testCases: [
        { input: '5', expectedOutput: '120' },
        { input: '3', expectedOutput: '6' }
      ]
    },
    {
      id: 'a1',
      level: 'Advanced',
      topic: 'Lists',
      title: 'Max and Sum in a List',
      statement: 'Given the list [4, 8, 1, 9, 3], print the maximum value on the first line and the sum on the second line.',
      exampleInput: 'No input',
      exampleOutput: `9
25`,
      hint: 'Use max() and sum().',
      testCases: [
        { input: '', expectedOutput: `9
25` }
      ]
    },
    {
      id: 'e1',
      level: 'Expert',
      topic: 'Recursion',
      title: 'Recursive Fibonacci',
      statement: 'Write a recursive function fib(n) and print the nth Fibonacci number. Assume fib(0)=0, fib(1)=1.',
      exampleInput: '6',
      exampleOutput: '8',
      hint: 'Base cases are 0 and 1. For others, return fib(n-1) + fib(n-2).',
      testCases: [
        { input: '6', expectedOutput: '8' },
        { input: '7', expectedOutput: '13' }
      ]
    }
  ];

  private pyodide: any = null;
  private solvedStorageKey = 'pylearn-practice-solved';

  selectedLevelIndex = signal(0);
  selectedQuestionId = signal('b1');
  code = signal('');
  customInput = signal('');
  output = signal('');
  runError = signal('');
  loadingRunner = signal(true);
  running = signal(false);
  submitting = signal(false);
  solvedIds = signal<string[]>(this.readSolvedIds());

  constructor() {
    this.initPyodide();
  }

  selectedLevel = computed(() => this.levels[this.selectedLevelIndex()]);

  selectedQuestions = computed(() =>
    this.questions.filter(
      (question) => question.level === this.selectedLevel().name
    )
  );

  selectedQuestion = computed(() =>
    this.questions.find((question) => question.id === this.selectedQuestionId()) ?? null
  );

  async initPyodide() {
    try {
      await this.loadPyodideScript();

      if (window.loadPyodide) {
        this.pyodide = await window.loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
        });
      }

      this.loadingRunner.set(false);
    } catch {
      this.loadingRunner.set(false);
      this.runError.set('Python runtime failed to load.');
    }
  }

  loadPyodideScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.loadPyodide) {
        resolve();
        return;
      }

      const existingScript = document.querySelector('script[data-pyodide="true"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        existingScript.addEventListener('error', () => reject());
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
      script.async = true;
      script.setAttribute('data-pyodide', 'true');
      script.onload = () => resolve();
      script.onerror = () => reject();
      document.body.appendChild(script);
    });
  }

  readSolvedIds(): string[] {
    const raw = localStorage.getItem(this.solvedStorageKey);
    return raw ? JSON.parse(raw) : [];
  }

  saveSolvedIds(ids: string[]) {
    localStorage.setItem(this.solvedStorageKey, JSON.stringify(ids));
    this.solvedIds.set(ids);
  }

  isQuestionSolved(questionId: string): boolean {
    return this.solvedIds().includes(questionId);
  }

  isLevelLocked(levelIndex: number): boolean {
    if (levelIndex === 0) {
      return false;
    }

    for (let i = 0; i < levelIndex; i++) {
      const previousLevelName = this.levels[i].name;
      const previousQuestions = this.questions.filter(
        (question) => question.level === previousLevelName
      );

      const allSolved = previousQuestions.every((question) =>
        this.isQuestionSolved(question.id)
      );

      if (!allSolved) {
        return true;
      }
    }

    return false;
  }

  levelSolvedCount(levelName: string): number {
    return this.questions.filter(
      (question) => question.level === levelName && this.isQuestionSolved(question.id)
    ).length;
  }

  selectLevel(index: number) {
    if (this.isLevelLocked(index)) {
      return;
    }

    this.selectedLevelIndex.set(index);
    const firstQuestion = this.questions.find(
      (question) => question.level === this.levels[index].name
    );

    if (firstQuestion) {
      this.selectedQuestionId.set(firstQuestion.id);
      this.code.set('');
      this.customInput.set(firstQuestion.exampleInput === 'No input' ? '' : firstQuestion.exampleInput);
      this.output.set('');
      this.runError.set('');
    }
  }

  selectQuestion(question: PracticeQuestion) {
    this.selectedQuestionId.set(question.id);
    this.code.set('');
    this.customInput.set(question.exampleInput === 'No input' ? '' : question.exampleInput);
    this.output.set('');
    this.runError.set('');
  }

  normalizeOutput(value: string): string {
    return value.replace(/\r/g, '').trim();
  }

  async executePython(userCode: string, stdin: string): Promise<{ output: string; error: string }> {
    if (!this.pyodide) {
      return { output: '', error: 'Python runtime is not ready yet.' };
    }

    this.pyodide.globals.set('user_code', userCode);
    this.pyodide.globals.set('stdin_data', stdin);

    const resultJson = await this.pyodide.runPythonAsync(`
import sys, io, builtins, traceback, json

_input_data = stdin_data.splitlines()

def mock_input(prompt=''):
    if _input_data:
        return _input_data.pop(0)
    return ''

builtins.input = mock_input

_stdout = io.StringIO()
_stderr = io.StringIO()

sys.stdout = _stdout
sys.stderr = _stderr

error = ""

try:
    exec(user_code, {})
except Exception:
    error = traceback.format_exc()

output = _stdout.getvalue()
json.dumps({"output": output, "error": error})
`);

    return JSON.parse(resultJson);
  }

  async runCode() {
    const question = this.selectedQuestion();
    if (!question) {
      return;
    }

    if (!this.code().trim()) {
      this.output.set('');
      this.runError.set('Please write some Python code before running.');
      return;
    }

    this.running.set(true);
    this.output.set('');
    this.runError.set('');

    try {
      const result = await this.executePython(this.code(), this.customInput());

      if (result.error) {
        this.runError.set(result.error);
      } else {
        this.output.set(result.output || 'Program ran successfully with no output.');
      }
    } catch {
      this.runError.set('Something went wrong while running the code.');
    } finally {
      this.running.set(false);
    }
  }

  async submitSolution() {
    const question = this.selectedQuestion();
    if (!question) {
      return;
    }

    if (!this.code().trim()) {
      this.output.set('');
      this.runError.set('Please write your solution before submitting.');
      return;
    }

    this.submitting.set(true);
    this.output.set('');
    this.runError.set('');

    try {
      for (const testCase of question.testCases) {
        const result = await this.executePython(this.code(), testCase.input);

        if (result.error) {
          this.runError.set(result.error);
          this.submitting.set(false);
          return;
        }

        const actual = this.normalizeOutput(result.output);
        const expected = this.normalizeOutput(testCase.expectedOutput);

        if (actual !== expected) {
          this.output.set(result.output || '(no output)');
          this.runError.set(
            `Test case failed.\n\nInput:\n${testCase.input || 'No input'}\n\nExpected Output:\n${testCase.expectedOutput}\n\nYour Output:\n${result.output || '(no output)'}`
          );
          this.submitting.set(false);
          return;
        }
      }

      const currentSolved = this.solvedIds();
      if (!currentSolved.includes(question.id)) {
        const updated = [...currentSolved, question.id];
        this.saveSolvedIds(updated);
      }

      this.output.set('All test cases passed.');
      this.runError.set('Question solved successfully.');

      const currentLevelName = question.level;
      const currentLevelQuestions = this.questions.filter(
        (q) => q.level === currentLevelName
      );
      const allCurrentSolved = currentLevelQuestions.every((q) =>
        [...this.solvedIds()].includes(q.id)
      );

      const nextLevelIndex = this.levels.findIndex((level) => level.name === currentLevelName) + 1;

      if (allCurrentSolved && nextLevelIndex < this.levels.length) {
        this.runError.set(
          `Question solved successfully.\n\nYou have completed the ${currentLevelName} level. The next level is now unlocked.`
        );
      }
    } catch {
      this.runError.set('Something went wrong while checking your solution.');
    } finally {
      this.submitting.set(false);
    }
  }

  resetProgress() {
    localStorage.removeItem(this.solvedStorageKey);
    this.solvedIds.set([]);
    this.selectLevel(0);
  }
}