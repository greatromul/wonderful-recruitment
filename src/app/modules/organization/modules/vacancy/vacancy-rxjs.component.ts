import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BehaviorSubject, Subject, Subscription, switchMap } from 'rxjs';

import { FormVacancy, VacancyFormGroup, VacancyToSave } from './models';
import { VacancyRxJsService } from './services';

interface VacancyLoadingState {
  vacancy: FormVacancy | null;
  isLoading: boolean;
}

@Component({
  selector: 'app-vacancy-rxjs',
  standalone: true,
  imports: [AsyncPipe, FormsModule, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, RouterModule],
  providers: [{ provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'fill' } }],
  templateUrl: './vacancy-rxjs.component.html',
  styleUrl: './vacancy.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VacancyRxjsComponent implements OnInit, OnDestroy {
  private readonly vacancyService = inject(VacancyRxJsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  private readonly vacancyStateSubject = new BehaviorSubject<VacancyLoadingState>({
    vacancy: null,
    isLoading: true,
  });
  
  protected readonly vacancyState$ = this.vacancyStateSubject.asObservable();
  protected form?: VacancyFormGroup;

  private readonly subscriptions = new Subscription();
  private readonly vacancyToSave = new Subject<VacancyToSave>();

  public ngOnInit(): void {
    this.loadVacancy();
    this.subscriptions.add(this.hadleFormSubmit());
  }

  public ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.vacancyStateSubject.complete();
  }

  public onSubmit(): void {
    if (this.form?.valid) {
      if (this.form.value.title && this.organizationId) {
        const vacancyToSave = {
          title: this.form.value.title,
          description: this.form.value.description ?? null,
          id: this.vacancyId,
          organizationId: this.organizationId,
        };

        this.vacancyToSave.next(vacancyToSave);
      }
    }
  }

  protected get vacancyId(): string | null {
    return this.route.snapshot.paramMap.get('id');
  }

  private loadVacancy(): void {
    const vacancySubscription = this.vacancyService.getFormVacancy(this.vacancyId).subscribe({
      next: (vacancy) => {
        this.vacancyStateSubject.next({
          vacancy,
          isLoading: false,
        });
        this.fillForm(vacancy);
      },
      error: () => {
        this.vacancyStateSubject.next({
          vacancy: null,
          isLoading: false,
        });
      },
    });

    this.subscriptions.add(vacancySubscription);
  }

  private hadleFormSubmit(): Subscription {
    return this.vacancyToSave.pipe(switchMap((vacancyToSave) => this.vacancyService.saveVacancy(vacancyToSave))).subscribe({
      next: () => {
        this.router.navigate(['/organizations']);
      },
      error: () => {
        // show the error message and remain on the form
      },
    });
  }

  private fillForm(vacancy: FormVacancy): void {
    this.form = this.formBuilder.group({
      title: new FormControl<string | null>(vacancy.title ?? null, { nonNullable: true, validators: [Validators.required] }),
      description: new FormControl<string | null>(vacancy.description ?? null, { nonNullable: true }),
    });
  }

  private get organizationId(): string | null {
    return this.route.snapshot.paramMap.get('organizationId');
  }
}
