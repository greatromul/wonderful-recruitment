import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { Organization } from '../models';
import { Vacancy } from '../modules/vacancy';

@Injectable({ providedIn: 'root' })
export class OrganizationRxJsService {
  private readonly http = inject(HttpClient);

  private readonly backendUrl = '/api/v1.0/organizations';

  public getOrganizations(): Observable<Organization[]> {
    return this.http.get<{ organizations: Organization[] }>(this.backendUrl).pipe(map((response) => response.organizations));
  }

  public loadVacancies(organizationId: string): Observable<Vacancy[]> {
    return this.http
      .get<{ vacancies: Vacancy[] }>(`${this.backendUrl}/${organizationId}/vacancies`)
      .pipe(map((response) => response.vacancies));
  }
}
