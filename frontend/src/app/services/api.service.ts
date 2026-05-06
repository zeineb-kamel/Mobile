import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl: string = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private storage: StorageService
  ) { }

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const token = this.storage.get('jwt_token');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  get<T>(endpoint: string, params?: any): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders(),
      params
    }).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }

  /** POST with FormData (no Content-Type header — browser sets multipart boundary) */
  postFormData<T>(endpoint: string, formData: FormData): Observable<T> {
    let headers = new HttpHeaders();
    const token = this.storage.get('jwt_token');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, formData, {
      headers
    }).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders()
    }).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side (network) error
      if (error.error.message?.includes('Http failure response')) {
        errorMessage = 'Cannot connect to server. Make sure you are on the same WiFi network and the backend is running.';
      } else {
        errorMessage = error.error.message;
      }
    } else if (error.status === 0) {
      // No response from server
      errorMessage = 'Connection refused. Check that the backend server is running and your phone is on the same WiFi network as the PC.';
    } else {
      // Server-side error with message
      errorMessage = error.error?.msg || error.error?.message || `Server error (${error.status})`;
    }

    console.error('API Error:', error.status, errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
