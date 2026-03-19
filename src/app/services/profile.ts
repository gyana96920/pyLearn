import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
  private baseUrl = 'http://localhost:5000/api/profile';

  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(this.baseUrl);
  }

  updateProfile(data: { name: string }): Observable<UpdateProfileResponse> {
    return this.http.put<UpdateProfileResponse>(this.baseUrl, data);
  }

  updateEmail(data: { email: string }): Observable<UpdateProfileResponse> {
    return this.http.put<UpdateProfileResponse>(`${this.baseUrl}/email`, data);
  }

  updatePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Observable<UpdatePasswordResponse> {
    return this.http.put<UpdatePasswordResponse>(`${this.baseUrl}/password`, data);
  }
}