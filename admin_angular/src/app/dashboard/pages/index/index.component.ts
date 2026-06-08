import { Component, OnInit, computed, signal } from '@angular/core';
import { AuthService } from '@core/services/auth.service';
import { PageHeaderService } from '@core/services/page-header.service';
import { ResourceApiService, ResourceRecord } from '@core/services/resource-api.service';
import { IconComponent } from '@app/shared/icon/icon.component';

@Component({
  selector: 'app-dashboard-index',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './index.component.html',
  styleUrl: './index.component.scss'
})
export class DashboardIndexComponent implements OnInit {
  readonly users = signal<ResourceRecord[]>([]);
  readonly greeting = computed(() => `${this.greetingText()}, ${this.auth.firstName()}`);

  constructor(
    private readonly api: ResourceApiService,
    private readonly auth: AuthService,
    private readonly header: PageHeaderService
  ) {}

  ngOnInit(): void {
    this.header.set('Dashboard', 'Overblik');
    this.api.latestUsers(5).subscribe((users) => this.users.set(users));
  }

  displayName(user: ResourceRecord): string {
    return [user['first_name'], user['last_name']].filter(Boolean).join(' ') || String(user['email'] ?? 'Ukendt bruger');
  }

  private greetingText(): string {
    const hour = new Date().getHours();

    if (hour < 9) return 'Godmorgen';
    if (hour < 12) return 'God formiddag';
    if (hour < 18) return 'God eftermiddag';
    return 'God aften';
  }
}
