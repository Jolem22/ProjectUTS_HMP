import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { from, Observable, switchMap, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth';
import {
  FirestoreDocument,
  FirestoreListResponse,
  FirestoreValue,
} from './firestore-value';

interface FirestoreWrite {
  update?: FirestoreDocument;
  transform?: {
    document: string;
    fieldTransforms: { fieldPath: string; increment: FirestoreValue }[];
  };
  updateMask?: { fieldPaths: string[] };
  currentDocument?: { exists: boolean };
}

@Injectable({ providedIn: 'root' })
export class FirestoreRestService {
  readonly baseUrl =
    `https://firestore.googleapis.com/v1/projects/${environment.firebase.projectId}` +
    '/databases/(default)/documents';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private withToken<T>(call: (headers: HttpHeaders) => Observable<T>): Observable<T> {
    return from(this.authService.auth.authStateReady()).pipe(
      switchMap(() => {
        const user = this.authService.auth.currentUser;
        return user
          ? from(user.getIdToken())
          : throwError(() => new Error('Silakan login untuk mengakses data.'));
      }),
      switchMap(token => call(new HttpHeaders({ Authorization: `Bearer ${token}` }))),
    );
  }

  documentName(collection: string, id: string): string {
    return `projects/${environment.firebase.projectId}/databases/(default)/documents/${collection}/${id}`;
  }

  private documentUrl(collection: string, id: string): string {
    return `${this.baseUrl}/${collection}/${encodeURIComponent(id)}`;
  }

  list(collection: string, pageToken = ''): Observable<FirestoreDocument[]> {
    let params = new HttpParams().set('pageSize', '1000');
    if (pageToken) params = params.set('pageToken', pageToken);
    return this.withToken(headers =>
      this.http.get<FirestoreListResponse>(`${this.baseUrl}/${collection}`, { headers, params }),
    ).pipe(
      switchMap(response => {
        const docs = response.documents ?? [];
        return response.nextPageToken
          ? this.list(collection, response.nextPageToken).pipe(
              switchMap(nextDocs => of([...docs, ...nextDocs])),
            )
          : of(docs);
      }),
    );
  }

  get(collection: string, id: string): Observable<FirestoreDocument> {
    return this.withToken(headers =>
      this.http.get<FirestoreDocument>(this.documentUrl(collection, id), { headers }),
    );
  }

  create(collection: string, fields: Record<string, FirestoreValue>): Observable<FirestoreDocument> {
    return this.withToken(headers =>
      this.http.post<FirestoreDocument>(`${this.baseUrl}/${collection}`, { fields }, { headers }),
    );
  }

  patch(
    collection: string,
    id: string,
    fields: Record<string, FirestoreValue>,
  ): Observable<FirestoreDocument> {
    let params = new HttpParams().set('currentDocument.exists', 'true');
    for (const field of Object.keys(fields)) {
      params = params.append('updateMask.fieldPaths', field);
    }
    return this.withToken(headers =>
      this.http.patch<FirestoreDocument>(
        this.documentUrl(collection, id), { fields }, { headers, params },
      ),
    );
  }

  delete(collection: string, id: string): Observable<void> {
    return this.withToken(headers =>
      this.http.delete<void>(this.documentUrl(collection, id), { headers }),
    );
  }

  commit(writes: FirestoreWrite[]): Observable<void> {
    return this.withToken(headers =>
      this.http.post<void>(`${this.baseUrl}:commit`, { writes }, { headers }),
    );
  }
}
