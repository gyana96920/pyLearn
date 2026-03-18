import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  login(payload: LoginPayload): Observable<any> {
    return this.http.post('http://localhost:5000/api/auth/login', payload);
  }

  signup(payload: SignupPayload): Observable<any> {
    return this.http.post('http://localhost:5000/api/auth/signup', payload);
  }
}