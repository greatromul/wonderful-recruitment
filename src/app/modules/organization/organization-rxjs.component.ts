import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule } from '@angular/router';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';

import { OrganizationVacancyListRxjsComponent } from './components/organization-vacancy-list/organization-vacancy-list-rxjs.component';
import { Organization } from './models';
import { Vacancy } from './modules/vacancy';
import { FilterOpenOrganizationsPipe, OrganizationRxJsService } from './services';

interface OrganizationLoadingState {
  organizations: Organization[] | null;
  isLoading: boolean;
}

interface VacancyLoadingState {
  vacancies: Vacancy[] | null;
  isLoading: boolean;
}

@Component({
  selector: 'app-organization-rxjs',
  standalone: true,
  imports: [AsyncPipe, MatExpansionModule, OrganizationVacancyListRxjsComponent, FilterOpenOrganizationsPipe, MatButtonModule, RouterModule],
  templateUrl: './organization-rxjs.component.html',
  styleUrl: './organization.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganizationRxjsComponent implements OnInit, OnDestroy {
  private readonly organizationService = inject(OrganizationRxJsService);

  private readonly organizationStateSubject = new BehaviorSubject<OrganizationLoadingState>({
    organizations: null,
    isLoading: true,
  });
  
  protected readonly organizationState$ = this.organizationStateSubject.asObservable();
  
  private readonly vacancyStatesMap = new Map<string, BehaviorSubject<VacancyLoadingState>>();
  private readonly subscription: Subscription = new Subscription();

  public ngOnInit(): void {
    // Load organizations
    const organizationsSubscription = this.organizationService.getOrganizations().subscribe({
      next: (organizations) => {
        this.organizationStateSubject.next({
          organizations,
          isLoading: false,
        });
      },
      error: () => {
        this.organizationStateSubject.next({
          organizations: null,
          isLoading: false,
        });
      },
    });

    this.subscription.add(organizationsSubscription);
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
    this.organizationStateSubject.complete();
    this.vacancyStatesMap.forEach((subject) => subject.complete());
  }

  protected loadVacanciesIfNeeded(organizationId: string): void {
    if (this.vacancyStatesMap.has(organizationId)) {
      return;
    }

    // Initialize loading state
    const stateSubject = new BehaviorSubject<VacancyLoadingState>({
      vacancies: null,
      isLoading: true,
    });
    this.vacancyStatesMap.set(organizationId, stateSubject);

    // Load vacancies
    const loadVacanciesSubscription = this.organizationService.loadVacancies(organizationId).subscribe({
      next: (vacancies) => {
        stateSubject.next({
          vacancies,
          isLoading: false,
        });
      },
      error: () => {
        stateSubject.next({
          vacancies: null,
          isLoading: false,
        });
      },
    });

    this.subscription.add(loadVacanciesSubscription);
  }

  protected getVacancyState$(organizationId: string): Observable<VacancyLoadingState> | null {
    return this.vacancyStatesMap.get(organizationId) ?? null;
  }
}
