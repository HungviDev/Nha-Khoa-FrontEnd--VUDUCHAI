// ==============================================================================
// MAIL SERVICE - EMAIL NOTIFICATION APIS
// ==============================================================================

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/dental.models';

export interface SendMailRequest {
  toEmail: string;
  subject: string;
  body: string;
}

@Injectable({
  providedIn: 'root'
})
export class MailService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/mail`;

  sendCustomMail(request: SendMailRequest): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/send`, request);
  }

  sendAppointmentNotification(appointmentId: number): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/appointment/${appointmentId}`, {});
  }
}

