import { Component, Input, OnChanges, OnDestroy, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ResourceConfig, ResourceFilter } from '@core/models/resource-config';
import { ResourceApiService, ResourceRecord } from '@core/services/resource-api.service';

@Component({
  selector: 'app-resource-list',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './resource-list.component.html',
  styleUrl: './resource-list.component.scss'
})
export class ResourceListComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) resource!: ResourceConfig;

  readonly rows = signal<ResourceRecord[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly selectedIds = signal(new Set<string | number>());
  readonly meta = signal({ currentPage: 1, lastPage: 1, total: 0 });
  readonly selectedCount = computed(() => this.selectedIds().size);

  searchTerm = '';
  activeFilter = '';
  page = 1;
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  private readonly routeSubscription: Subscription;

  constructor(
    private readonly api: ResourceApiService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    this.routeSubscription = this.route.queryParamMap.subscribe((params) => {
      this.readQuery(params);

      if (this.resource) {
        this.load();
      }
    });
  }

  ngOnChanges(): void {
    this.readQuery(this.route.snapshot.queryParamMap);
    this.load();
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }

  load(): void {
    if (this.resource.supportsIndex === false) {
      this.rows.set([]);
      this.selectedIds.set(new Set());
      this.meta.set({ currentPage: 1, lastPage: 1, total: 0 });
      this.error.set('');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.api.index(this.resource, {
      page: this.page,
      limit: 25,
      search: this.searchTerm,
      sort: this.sortColumn,
      direction: this.sortDirection,
      filter: this.activeFilter
    }).subscribe({
      next: (collection) => {
        this.rows.set(collection.data);
        this.selectedIds.set(new Set());
        this.meta.set({
          currentPage: collection.meta?.current_page ?? this.page,
          lastPage: collection.meta?.last_page ?? this.page,
          total: collection.meta?.total ?? collection.data.length
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Listen kunne ikke hentes.');
        this.loading.set(false);
      }
    });
  }

  search(): void {
    this.navigateWith({ page: 1, search: this.searchTerm.trim() || null });
  }

  applyFilter(filter?: ResourceFilter): void {
    this.navigateWith({ page: 1, filter: filter?.key ?? null });
  }

  sort(column: string): void {
    const direction = this.sortColumn === column && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.navigateWith({ page: 1, sort: column, direction });
  }

  goToPage(page: number): void {
    const lastPage = this.meta().lastPage || 1;
    const nextPage = Math.max(1, Math.min(page, lastPage));
    this.navigateWith({ page: nextPage });
  }

  remove(row: ResourceRecord, force = false): void {
    const id = this.rowId(row);

    if (!id) {
      return;
    }

    this.api.destroy(this.resource, id, force).subscribe(() => this.load());
  }

  bulkDelete(force = false): void {
    const ids = Array.from(this.selectedIds());

    if (!ids.length) {
      return;
    }

    this.loading.set(true);
    this.api.bulkDestroy(this.resource, ids, force).subscribe({
      next: () => this.load(),
      error: () => {
        this.error.set('De valgte poster kunne ikke slettes.');
        this.loading.set(false);
      }
    });
  }

  bulkRestore(): void {
    const ids = Array.from(this.selectedIds());

    if (!ids.length) {
      return;
    }

    this.loading.set(true);
    this.api.restore(this.resource, ids).subscribe({
      next: () => this.load(),
      error: () => {
        this.error.set('De valgte poster kunne ikke gendannes.');
        this.loading.set(false);
      }
    });
  }

  toggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const ids = checked ? this.visibleIds() : [];
    this.selectedIds.set(new Set(ids));
  }

  toggleRow(row: ResourceRecord, event: Event): void {
    const id = this.rowId(row);

    if (!id) {
      return;
    }

    const checked = (event.target as HTMLInputElement).checked;
    const selected = new Set(this.selectedIds());

    if (checked) {
      selected.add(id);
    } else {
      selected.delete(id);
    }

    this.selectedIds.set(selected);
  }

  allVisibleSelected(): boolean {
    const ids = this.visibleIds();
    return ids.length > 0 && ids.every((id) => this.selectedIds().has(id));
  }

  isSelected(row: ResourceRecord): boolean {
    const id = this.rowId(row);
    return Boolean(id && this.selectedIds().has(id));
  }

  rowId(row: ResourceRecord): string | number | null {
    const id = row['id'];
    return typeof id === 'string' || typeof id === 'number' ? id : null;
  }

  value(row: ResourceRecord, column: string): string {
    const value = row[column];

    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? 'Ja' : 'Nej';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }

  sortLabel(column: string): string {
    if (this.sortColumn !== column) {
      return '';
    }

    return this.sortDirection === 'asc' ? 'stigende' : 'faldende';
  }

  unsupportedText(): string {
    return `${this.resource.pluralLabel} har ikke en liste-route i Laravel API'et. Ruterne understøtter derfor kun opret, vis, rediger og slet for enkeltposter.`;
  }

  private readQuery(params: ParamMap): void {
    const requestedPage = Number(params.get('page') ?? 1);
    const direction = params.get('direction');

    this.page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    this.searchTerm = params.get('search') ?? '';
    this.activeFilter = params.get('filter') ?? '';
    this.sortColumn = params.get('sort') ?? this.resource?.defaultSort ?? 'id';
    this.sortDirection = direction === 'desc' ? 'desc' : this.resource?.defaultDirection ?? 'asc';
  }

  private navigateWith(changes: Record<string, string | number | null>): void {
    const queryParams = this.cleanParams({
      page: this.page,
      search: this.searchTerm.trim() || null,
      filter: this.activeFilter || null,
      sort: this.sortColumn || null,
      direction: this.sortDirection,
      ...changes
    });
    const tree = this.router.createUrlTree([], { relativeTo: this.route, queryParams });

    window.location.href = this.router.serializeUrl(tree);
  }

  private cleanParams(params: Record<string, string | number | null>): Record<string, string | number> {
    return Object.entries(params).reduce<Record<string, string | number>>((result, [key, value]) => {
      if (value !== null && value !== '') {
        result[key] = value;
      }

      return result;
    }, {});
  }

  private visibleIds(): Array<string | number> {
    return this.rows().map((row) => this.rowId(row)).filter((id): id is string | number => id !== null);
  }
}
