import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MonitorService } from '../../services/monitor.service';

@Component({
  selector: 'app-monitor-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card">
      <h2>Add monitor</h2>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Name</label>
        <input formControlName="name" placeholder="e.g. Company website" />
        @if (c.name.touched && c.name.invalid) { <small class="err">Name is required</small> }

        <label>URL</label>
        <input formControlName="url" placeholder="https://example.com" />
        @if (c.url.touched && c.url.invalid) { <small class="err">Enter a full URL starting with http:// or https://</small> }

        @if (error()) { <p class="err">{{ error() }}</p> }
        <button type="submit" [disabled]="form.invalid || saving()">Start monitoring</button>
        <a routerLink="/">Cancel</a>
      </form>
    </div>
  `,
})
export class MonitorFormComponent {
  private fb = inject(FormBuilder);
  private svc = inject(MonitorService);
  private router = inject(Router);

  saving = signal(false);
  error = signal('');
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    url: ['', [Validators.required, Validators.pattern(/^https?:\/\/\S+$/i)]],
  });

  get c() { return this.form.controls; }

  submit() {
    this.saving.set(true);
    const { name, url } = this.form.getRawValue();
    this.svc.add(name, url).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => { this.error.set('Could not add the monitor.'); this.saving.set(false); },
    });
  }
}