import { Component, Input, OnChanges, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldConfig, ResourceConfig } from '@core/models/resource-config';
import { ResourceApiService, ResourceRecord } from '@core/services/resource-api.service';

@Component({
  selector: 'app-resource-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './resource-form.component.html',
  styleUrl: './resource-form.component.scss'
})
export class ResourceFormComponent implements OnChanges {
  @Input({ required: true }) resource!: ResourceConfig;
  @Input() id?: string | number | null;

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly form = signal<FormGroup>(new FormGroup({}));

  constructor(
    private readonly api: ResourceApiService,
    private readonly router: Router
  ) {}

  ngOnChanges(): void {
    this.buildForm();

    if (this.id) {
      this.loading.set(true);
      this.api.show(this.resource, this.id).subscribe({
        next: (record) => {
          this.form().patchValue(this.toFormValue(record));
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Posten kunne ikke hentes.');
          this.loading.set(false);
        }
      });
    }
  }

  submit(): void {
    const form = this.form();

    if (form.invalid || this.saving()) {
      form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');

    const payload = this.fromFormValue(form.getRawValue());
    const request = this.id ? this.api.update(this.resource, this.id, payload) : this.api.create(this.resource, payload);

    request.subscribe({
      next: () => void this.router.navigateByUrl(`${this.resource.routeBase}/index`),
      error: () => {
        this.error.set('Data kunne ikke gemmes.');
        this.saving.set(false);
      }
    });
  }

  control(field: FieldConfig): FormControl {
    return this.form().get(field.key) as FormControl;
  }

  saveLabel(): string {
    const label = this.resource.label.toLowerCase();
    return this.saving() ? `Gemmer ${label}` : `Gem ${label}`;
  }

  private buildForm(): void {
    const controls = this.resource.fields.reduce<Record<string, FormControl<unknown>>>((result, field) => {
      result[field.key] = new FormControl<unknown>('', field.required ? [Validators.required] : []);
      return result;
    }, {});

    this.form.set(new FormGroup(controls));
  }

  private toFormValue(record: ResourceRecord): ResourceRecord {
    return this.resource.fields.reduce<ResourceRecord>((result, field) => {
      const value = record[field.key];
      result[field.key] = field.type === 'json' && value !== undefined ? JSON.stringify(value, null, 2) : value ?? '';
      return result;
    }, {});
  }

  private fromFormValue(value: ResourceRecord): ResourceRecord {
    return this.resource.fields.reduce<ResourceRecord>((result, field) => {
      const raw = value[field.key];

      if (raw === '' || raw === undefined) {
        return result;
      }

      if (field.type === 'boolean') {
        result[field.key] = Boolean(raw);
        return result;
      }

      if (field.type === 'number') {
        result[field.key] = Number(raw);
        return result;
      }

      if (field.type === 'json') {
        try {
          result[field.key] = typeof raw === 'string' ? JSON.parse(raw) : raw;
        } catch {
          result[field.key] = raw;
        }
        return result;
      }

      result[field.key] = raw;
      return result;
    }, {});
  }
}
