import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of } from 'rxjs';

import { Vacancy, VacancyToSave } from '../models';
import { FormVacancy } from '../models/form-vacancy.model';

@Injectable({ providedIn: 'root' })
export class VacancyRxJsService {
  private readonly http = inject(HttpClient);

  private readonly backendUrl = '/api/v1.0/vacancies';

  public getVacancy(vacancyId: string): Observable<Vacancy> {
    return this.http.get<Vacancy>(`${this.backendUrl}/${vacancyId}`);
  }

  public getFormVacancy(vacancyId: string | null): Observable<FormVacancy> {
    return vacancyId
      ? this.http.get<{vacancy: Vacancy}>(`${this.backendUrl}/${vacancyId}`).pipe(          
          map((response) => ({
            title: response.vacancy.title,
            description: response.vacancy.description,
          })),
        )
      : of({}); // Return an empty object if vacancyId is null
  }

  public saveVacancy(vacancy: VacancyToSave): Observable<Vacancy> {
    if (vacancy.id) {
      // Update existing vacancy
      return this.http
        .put<{ vacancy: Vacancy }>(`${this.backendUrl}/${vacancy.id}`, {
          title: vacancy.title,
          description: vacancy.description,
        })
        .pipe(map((response) => response.vacancy));
    } else {
      // Create new vacancy
      return this.http
        .post<{ vacancy: Vacancy }>(`/api/v1.0/organizations/${vacancy.organizationId}/vacancies`, {
          title: vacancy.title,
          description: vacancy.description,
        })
        .pipe(map((response) => response.vacancy));
    }
  }
}
