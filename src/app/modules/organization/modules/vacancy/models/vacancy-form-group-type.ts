import { FormControl, FormGroup } from '@angular/forms';

export type VacancyFormGroup = FormGroup<{
  title: FormControl<string | null>;
  description: FormControl<string | null>;
}>;
