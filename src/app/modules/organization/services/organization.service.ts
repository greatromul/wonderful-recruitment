import { Injectable } from '@angular/core';

import { Organization } from '../models';
import { Vacancy } from '../modules/vacancy';

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private readonly backendUrl = '/api/v1.0/organizations';

  public async getOrganizations(): Promise<Organization[]> {
    const response = await fetch(this.backendUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch organizations: ${response.statusText}`);
    }
    
    const data = await response.json() as { organizations: Organization[] };
    return data.organizations;
  }

  public async loadVacancies(organizationId: string): Promise<Vacancy[]> {
    const response = await fetch(`${this.backendUrl}/${organizationId}/vacancies`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch vacancies: ${response.statusText}`);
    }
    
    const data = await response.json() as { vacancies: Vacancy[] };
    return data.vacancies;
  }
}
