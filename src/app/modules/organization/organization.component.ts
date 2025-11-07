import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule } from '@angular/router';

import { OrganizationVacancyListComponent } from './components/organization-vacancy-list/organization-vacancy-list.component';
import { Organization } from './models';
import { Vacancy } from './modules/vacancy';
import { OrganizationService } from './services';

interface VacancyLoadingState {
  vacancies: Vacancy[] | null;
  isLoading: boolean;
}

@Component({
  selector: 'app-organization',
  standalone: true,
  imports: [MatExpansionModule, OrganizationVacancyListComponent, MatButtonModule, RouterModule],
  templateUrl: './organization.component.html',
  styleUrl: './organization.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganizationComponent implements OnInit {
  private readonly organizationService = inject(OrganizationService);

  // Organizations state
  protected readonly organizationsLoading = signal(true);
  protected readonly organizations = signal<Organization[] | null>(null);
  protected readonly organizationsError = signal(false);

  // Filter organizations with open positions
  protected readonly openOrganizations = computed(() => {
    const organizations = this.organizations();
    return organizations?.filter((org) => org.openPositionsCount > 0) ?? [];
  });

  // Vacancy states per organization
  private readonly vacancyStatesMap = new Map<string, {
    vacancies: ReturnType<typeof signal<Vacancy[] | null>>;
    isLoading: ReturnType<typeof signal<boolean>>;
  }>();

  public async ngOnInit(): Promise<void> {
    await this.loadOrganizations();
  }

  protected async loadVacanciesIfNeeded(organizationId: string): Promise<void> {
    if (this.vacancyStatesMap.has(organizationId)) {
      return;
    }

    // Initialize signals for this organization
    const vacanciesSignal = signal<Vacancy[] | null>(null);
    const isLoadingSignal = signal(true);
    
    this.vacancyStatesMap.set(organizationId, {
      vacancies: vacanciesSignal,
      isLoading: isLoadingSignal,
    });

    try {
      const vacancies = await this.organizationService.loadVacancies(organizationId);
      vacanciesSignal.set(vacancies);
      isLoadingSignal.set(false);
    } catch (error) {
      vacanciesSignal.set(null);
      isLoadingSignal.set(false);
    }
  }

  protected getVacancies(organizationId: string): Vacancy[] | null {
    return this.vacancyStatesMap.get(organizationId)?.vacancies() ?? null;
  }

  protected isLoadingVacancies(organizationId: string): boolean {
    return this.vacancyStatesMap.get(organizationId)?.isLoading() ?? false;
  }

  protected hasVacancyState(organizationId: string): boolean {
    return this.vacancyStatesMap.has(organizationId);
  }

  private async loadOrganizations(): Promise<void> {
    try {
      const organizations = await this.organizationService.getOrganizations();
      this.organizations.set(organizations);
      this.organizationsLoading.set(false);
    } catch (error) {
      this.organizationsError.set(true);
      this.organizationsLoading.set(false);
    }
  }
}
