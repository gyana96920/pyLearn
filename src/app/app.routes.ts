import { Routes } from '@angular/router';
import { AppLayout } from './layout/app-layout/app-layout';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Signup } from './pages/signup/signup';
import { Dashboard } from './pages/dashboard/dashboard';
import { Lessons } from './pages/lessons/lessons';
import { Practice } from './pages/practice/practice';
import { Exam } from './pages/exam/exam';
import { Profile } from './pages/profile/profile';
import { authGuard } from './auth.guard';
import { examExitGuard } from './exam-exit.guard';
import { SignupSuccess } from './pages/signup-success/signup-success';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },

  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'lessons', component: Lessons },
      { path: 'practice', component: Practice },
      { path: 'exam', component: Exam, canDeactivate: [examExitGuard] },
      { path: 'profile', component: Profile },
      { path: 'signup-success', component: SignupSuccess },
    ]
  },

  { path: '**', redirectTo: '' }
];