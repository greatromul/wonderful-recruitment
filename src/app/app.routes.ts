import { Routes } from '@angular/router';

import { OrganizationComponent, OrganizationRxjsComponent } from './modules/organization';
import { VacancyComponent, VacancyRxjsComponent } from './modules/organization/modules/vacancy';

// Simple routes for the application (normally they should be lazy loaded)
export const routes: Routes = [
  {
    path: 'organizations-rxjs',
    component: OrganizationRxjsComponent,
  },
  {
    path: 'organizations-rxjs/:organizationId/vacancies/add',
    component: VacancyRxjsComponent,
  },
  {
    path: 'organizations-rxjs/:organizationId/vacancies/:id',
    component: VacancyRxjsComponent,
  },
  {
    path: 'organizations',
    component: OrganizationComponent,
  },
  {
    path: 'organizations/:organizationId/vacancies/add',
    component: VacancyComponent,
  },
  {
    path: 'organizations/:organizationId/vacancies/:id',
    component: VacancyComponent,
  },
];
