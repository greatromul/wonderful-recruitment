import { Pipe, PipeTransform } from '@angular/core';

import { Organization } from '../models';

/**
 * @description Filters an array of organizations to only include those with at least one open position.
 * @param organizations An array of Organization objects to be filtered.
 *
 * Examples:
 * - HTML: *ngFor="let organization of organizations$ | async | withOpenVacancies "
 * - TS: this.openOrgs = this.pipe.transform(organizations);
 */
@Pipe({
  name: 'withOpenVacancies',
  standalone: true,
})
export class FilterOpenOrganizationsPipe implements PipeTransform {
  transform(organizations: Organization[] | null): Organization[] {
    if (!organizations) return [];
    return organizations.filter((org) => org.openPositionsCount > 0);
  }
}
