import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';

import { Vacancy } from '../../modules/vacancy';

@Component({
  selector: 'app-organization-vacancy-list-rxjs',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './organization-vacancy-list-rxjs.component.html',
  styleUrl: './organization-vacancy-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganizationVacancyListRxjsComponent {
  @Input() vacancies: Vacancy[] = [];
  @Input({ required: true }) organizationId!: string;
}
