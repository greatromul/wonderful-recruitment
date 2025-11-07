import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';

import { Vacancy } from '../../modules/vacancy';

@Component({
  selector: 'app-organization-vacancy-list',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './organization-vacancy-list.component.html',
  styleUrl: './organization-vacancy-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganizationVacancyListComponent {
  @Input() vacancies: Vacancy[] = [];
  @Input({ required: true }) organizationId!: string;
}
