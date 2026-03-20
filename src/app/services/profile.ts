import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

export interface Badge {
  title: string;
  description: string;
  unlocked: boolean;
}

export interface ProfileResponse {
  user: UserProfile;
  badges: Badge[];
}

export interface UpdateProfileResponse {
  message: string;
  user: UserProfile;
}

export interface UpdatePasswordResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/auth`;

  getProfile(): Observable<ProfileResponse> {
    return this.http.get<any>(`${this.baseUrl}/profile`).pipe(
      map(response => ({
        user: {
          id: response.data.user._id,
          name: response.data.user.name,
          email: response.data.user.email
        },
        badges: []
      }))
    );
  }

  updateProfile(data: { name: string }): Observable<UpdateProfileResponse> {
    return this.http.put<any>(`${this.baseUrl}/profile`, data).pipe(
      map(response => ({
        message: response.message || 'Profile updated',
        user: {
          id: response.data.user._id,
          name: response.data.user.name,
          email: response.data.user.email
        }
      }))
    );
  }

  updateEmail(data: { email: string }): Observable<UpdateProfileResponse> {
    return this.http.put<any>(`${this.baseUrl}/profile`, data).pipe(
      map(response => ({
        message: response.message || 'Email updated',
        user: {
          id: response.data.user._id,
          name: response.data.user.name,
          email: response.data.user.email
        }
      }))
    );
  }

  updatePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Observable<UpdatePasswordResponse> {
    return this.http.put<any>(`${this.baseUrl}/change-password`, data).pipe(
      map(response => ({
        message: response.message || 'Password changed'
      }))
    );
  }
}