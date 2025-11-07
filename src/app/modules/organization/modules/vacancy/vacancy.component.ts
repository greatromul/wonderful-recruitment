import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { FormVacancy, VacancyFormGroup, VacancyToSave } from './models';
import { VacancyService } from './services';

@Component({
  selector: 'app-vacancy',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, RouterModule],
  providers: [{ provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'fill' } }],
  templateUrl: './vacancy.component.html',
  styleUrl: './vacancy.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VacancyComponent implements OnInit {
  private readonly vacancyService = inject(VacancyService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly isLoading = signal(true);
  protected readonly loadingError = signal(false);
  protected readonly isSaving = signal(false);
  protected form?: VacancyFormGroup;

  protected get vacancyId(): string | null {
    return this.route.snapshot.paramMap.get('id');
  }

  private get organizationId(): string | null {
    return this.route.snapshot.paramMap.get('organizationId');
  }

  public async ngOnInit(): Promise<void> {
    await this.loadVacancy();
  }

  protected async onSubmit(): Promise<void> {
    if (!this.form?.valid || !this.organizationId) {
      return;
    }

    if (this.form.value.title) {
      const vacancyToSave: VacancyToSave = {
        title: this.form.value.title,
        description: this.form.value.description ?? null,
        id: this.vacancyId,
        organizationId: this.organizationId,
      };

      this.isSaving.set(true);

      try {
        await this.vacancyService.saveVacancy(vacancyToSave);
        await this.router.navigate(['/organizations']);
      } catch (error) {
        // Show error message and remain on the form
        this.isSaving.set(false);
      }
    }
  }

  private async loadVacancy(): Promise<void> {
    try {
      const vacancy = await this.vacancyService.getFormVacancy(this.vacancyId);
      this.fillForm(vacancy);
      this.isLoading.set(false);
    } catch (error) {
      this.loadingError.set(true);
      this.isLoading.set(false);
    }
  }

  private fillForm(vacancy: FormVacancy): void {
    this.form = this.formBuilder.group({
      title: new FormControl<string | null>(vacancy.title ?? null, { nonNullable: true, validators: [Validators.required] }),
      description: new FormControl<string | null>(vacancy.description ?? null, { nonNullable: true }),
    });
  }
}
