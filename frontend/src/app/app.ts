import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: './app.css',
  template: `
    <nav>
      <strong>Health Monitor</strong>
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
      <a routerLink="/incidents" routerLinkActive="active">Incidents</a>
    </nav>
    <main><router-outlet /></main>
  `,
})
export class App {
  protected readonly title = signal('frontend');
}