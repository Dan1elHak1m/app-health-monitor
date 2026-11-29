import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { timer, switchMap } from 'rxjs';
import { MonitorService } from '../../services/monitor.service';
import { Incident } from '../../services/models';
import { formatDuration } from '../../core/format';

@Component({
  selector: 'app-incident-list',
  imports: [DatePipe],
  template: `
    <h2>Incidents</h2>
    @if (incidents().length === 0) {
      <p>No incidents recorded yet.</p>
    } @else {
      <table>
        <thead>
          <tr><th>Monitor</th><th>Started</th><th>Resolved</th><th>Duration</th><th>Reason</th></tr>
        </thead>
        <tbody>
          @for (i of incidents(); track i.id) {
            <tr>
              <td><strong>{{ i.monitor_name }}</strong><br><small>{{ i.url }}</small></td>
              <td>{{ i.started_at | date: 'dd MMM, HH:mm:ss' }}</td>
              <td>
                @if (i.resolved_at) { {{ i.resolved_at | date: 'dd MMM, HH:mm:ss' }} }
                @else { <span class="status down">ONGOING</span> }
              </td>
              <td>{{ duration(i.duration_sec) }}</td>
              <td>{{ i.reason }}</td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class IncidentListComponent {
  private svc = inject(MonitorService);
  incidents = signal<Incident[]>([]);

  constructor() {
    timer(0, 10000).pipe(
      switchMap(() => this.svc.incidents()),
      takeUntilDestroyed()
    ).subscribe(rows => this.incidents.set(rows));
  }

  duration(sec: number) { return formatDuration(sec); }
}