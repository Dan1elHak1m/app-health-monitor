import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { API } from '../core/api';
import { Check, Incident, Monitor } from './models';

@Injectable({ providedIn: 'root' })
export class MonitorService {
  private http = inject(HttpClient);

  list() {
    return this.http.get<Monitor[]>(`${API}/monitors`).pipe(
      // MySQL sends the rounded uptime as text, so turn it into a number
      map(rows => rows.map(r => ({
        ...r,
        uptime_24h: r.uptime_24h === null ? null : Number(r.uptime_24h),
      })))
    );
  }

  add(name: string, url: string) {
    return this.http.post<{ id: number }>(`${API}/monitors`, { name, url });
  }

  remove(id: number) {
    return this.http.delete(`${API}/monitors/${id}`);
  }

  checks(id: number) {
    return this.http.get<Check[]>(`${API}/monitors/${id}/checks`);
  }

  incidents() {
    return this.http.get<Incident[]>(`${API}/incidents`);
  }
}