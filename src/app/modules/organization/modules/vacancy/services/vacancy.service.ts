import { Injectable } from '@angular/core';

import { Vacancy, VacancyToSave } from '../models';
import { FormVacancy } from '../models/form-vacancy.model';

@Injectable({ providedIn: 'root' })
export class VacancyService {
  private readonly backendUrl = '/api/v1.0/vacancies';

  public async getVacancy(vacancyId: string): Promise<Vacancy> {
    const response = await fetch(`${this.backendUrl}/${vacancyId}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch vacancy: ${response.statusText}`);
    }
    
    return await response.json() as Vacancy;
  }

  public async getFormVacancy(vacancyId: string | null): Promise<FormVacancy> {
    if (!vacancyId) {
      return {}; // Return an empty object if vacancyId is null
    }

    const response = await fetch(`${this.backendUrl}/${vacancyId}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch vacancy: ${response.statusText}`);
    }
    
    const data = await response.json() as { vacancy: Vacancy };
    
    return {
      title: data.vacancy.title,
      description: data.vacancy.description,
    };
  }

  public async saveVacancy(vacancy: VacancyToSave): Promise<Vacancy> {
    if (vacancy.id) {
      // Update existing vacancy
      const response = await fetch(`${this.backendUrl}/${vacancy.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: vacancy.title,
          description: vacancy.description,
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to update vacancy: ${response.statusText}`);
      }
      
      const data = await response.json() as { vacancy: Vacancy };
      return data.vacancy;
    } else {
      // Create new vacancy
      const response = await fetch(`/api/v1.0/organizations/${vacancy.organizationId}/vacancies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: vacancy.title,
          description: vacancy.description,
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create vacancy: ${response.statusText}`);
      }
      
      const data = await response.json() as { vacancy: Vacancy };
      return data.vacancy;
    }
  }
}
