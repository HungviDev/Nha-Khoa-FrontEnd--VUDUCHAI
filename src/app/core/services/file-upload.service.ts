// ==============================================================================
// FILE UPLOAD SERVICE - UPLOAD FILES TO CLOUDINARY VIA BACKEND
// ==============================================================================

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/dental.models';

export interface FileUploadResponse {
  url: string;
  publicId: string;
  format?: string;
  resourceType?: string;
  bytes?: number;
  originalFilename?: string;
}

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/files`;

  /**
   * POST /api/v1/files/upload?folder=...
   * Upload a file using multipart/form-data
   */
  uploadFile(file: File, folder: string = 'nhakhoa'): Observable<ApiResponse<FileUploadResponse>> {
    const formData = new FormData();
    formData.append('file', file);

    const params = new HttpParams().set('folder', folder);

    return this.http.post<ApiResponse<FileUploadResponse>>(
      `${this.baseUrl}/upload`,
      formData,
      { params }
    );
  }

  /**
   * DELETE /api/v1/files?publicId=...
   * Delete an uploaded file from Cloudinary
   */
  deleteFile(publicId: string): Observable<ApiResponse<void>> {
    const params = new HttpParams().set('publicId', publicId);
    return this.http.delete<ApiResponse<void>>(this.baseUrl, { params });
  }
}

