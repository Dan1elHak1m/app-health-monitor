import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap, timer } from 'rxjs';
import { MonitorService } from '../../services/monitor.service';
import { Check, Monitor } from '../../services/models';
import { ResponseChartComponent } from '../../components/response-chart.component';

interface Card extends Monitor {
  checks: Check[];
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, ResponseChartComponent],
  template: `
    <div class="bar">
      <div>
        <h2>Dashboard</h2>
        @if (loaded() && cards().length) {
          <p class="sub">
            {{ upCount() }} of {{ cards().length }} services up
            @if (updated()) { &middot; updated {{ updated() | date: 'HH:mm:ss' }} (refreshes every 10 seconds) }
          </p>
        }
      </div>
      <a routerLink="/monitors/new" class="btn">Add monitor</a>
    </div>

    @if (error()) { <p class="banner err">{{ error() }}</p> }
    @if (loaded() && !error() && cards().length === 0) {
      <p>No monitors yet. Add one to start checking.</p>
    }

    <div class="grid">
      @for (c of cards(); track c.id) {
        <article class="monitor" [class.is-down]="!c.is_up">
          <header>
            <div>
              <h3>{{ c.name }}</h3>
              <a class="url" [href]="c.url" target="_blank" rel="noopener">{{ c.url }}</a>
            </div>
            <span class="status" [class.up]="c.is_up" [class.down]="!c.is_up">
              {{ c.is_up ? 'UP' : 'DOWN' }}
            </span>
          </header>

          <dl>
            <div><dt>Response</dt><dd>{{ c.last_response_ms !== null ? c.last_response_ms + ' ms' : '-' }}</dd></div>
            <div><dt>Uptime (24h)</dt><dd>{{ c.uptime_24h !== null ? c.uptime_24h + '%' : '-' }}</dd></div>
            <div><dt>Last checked</dt><dd>{{ c.last_checked ? (c.last_checked | date: 'HH:mm:ss') : 'Pending' }}</dd></div>
          </dl>

          <app-response-chart [checks]="c.checks" />

          <footer>
            <button type="button" class="link-btn danger" (click)="remove(c)">Delete</button>
          </footer>
        </article>
      }
    </div>
  `,
})
export class DashboardComponent {
  private svc = inject(MonitorService);

  cards = signal<Card[]>([]);
  error = signal('');
  loaded = signal(false);
  updated = signal<Date | null>(null);
  upCount = computed(() => this.cards().filter(c => c.is_up).length);

  constructor() {
    timer(0, 10000).pipe(
      switchMap(() =>
        this.svc.list().pipe(
          switchMap(monitors =>
            monitors.length
              ? forkJoin(monitors.map(m => this.svc.checks(m.id))).pipe(
                  map(all => monitors.map((m, i): Card => ({ ...m, checks: all[i] }))))
              : of([] as Card[])
          ),
          catchError(() => {
            this.error.set('Cannot reach the monitor API. Is the back-end running on port 3001?');
            return of(null);
          })
        )
      ),
      takeUntilDestroyed()
    ).subscribe(result => {
      if (result) {
        this.cards.set(result);
        this.error.set('');
        this.updated.set(new Date());
      }
      this.loaded.set(true);
    });
  }

  remove(card: Card) {
    if (!confirm(`Delete monitor "${card.name}"? Its history will be removed too.`)) return;
    this.svc.remove(card.id).subscribe(() =>
      this.cards.update(list => list.filter(c => c.id !== card.id)));
  }
}