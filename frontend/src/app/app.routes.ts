import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { MonitorFormComponent } from './pages/monitor-form/monitor-form.component';
import { IncidentListComponent } from './pages/incident-list/incident-list.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'monitors/new', component: MonitorFormComponent },
  { path: 'incidents', component: IncidentListComponent },
  { path: '**', redirectTo: '' },
];