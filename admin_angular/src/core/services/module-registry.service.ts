import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { catchError, Observable, of, tap } from 'rxjs';
import { NAVIGATION_FILES } from '../config/navigation-files';
import { ADMIN_RESOURCES } from '../models/admin-resources';
import { ModuleNavigationConfig, NavigationGroup, NavigationItemConfig } from '../models/navigation-config';
import { ModuleFlags, ResourceConfig } from '../models/resource-config';

@Injectable({ providedIn: 'root' })
export class ModuleRegistryService {
  readonly moduleFlags = signal<ModuleFlags>({});
  readonly navigationGroups = signal<NavigationGroup[]>([]);
  readonly loaded = signal(false);

  constructor(private readonly http: HttpClient) {}

  load(): Observable<ModuleFlags> {
    return this.http.get<ModuleFlags>('/modules.json').pipe(
      catchError(() => of({} as ModuleFlags)),
      tap((flags) => {
        this.moduleFlags.set(flags);
        this.navigationGroups.set(this.buildNavigation(flags));
        this.loaded.set(true);
      })
    );
  }

  findByKey(key: string): ResourceConfig | undefined {
    return ADMIN_RESOURCES.find((resource) => resource.key === key);
  }

  findByRoute(moduleName: string, resourceName: string): ResourceConfig | undefined {
    const key = `${moduleName.toLowerCase()}.${resourceName}`;

    return ADMIN_RESOURCES.find((resource) => resource.key === key);
  }

  private buildNavigation(flags: ModuleFlags): NavigationGroup[] {
    const groups = new Map<string, NavigationGroup>();

    for (const config of NAVIGATION_FILES) {
      if (!this.isNavigationVisible(config, flags)) {
        continue;
      }

      const items = config.items
        .filter((item) => item.visible !== false)
        .sort((a, b) => (a.order ?? 100) - (b.order ?? 100));

      if (!items.length) {
        continue;
      }

      const key = config.groupKey ?? this.slug(config.label);
      const current = groups.get(key);

      if (current) {
        current.items = this.mergeItems(current.items, items);
        current.order = Math.min(current.order, config.order ?? current.order);
        current.href = current.items[0]?.href ?? current.href;
        continue;
      }

      groups.set(key, {
        key,
        label: config.label,
        icon: config.icon ?? 'folder',
        href: items[0]?.href ?? '/dashboard',
        order: config.order ?? 100,
        items
      });
    }

    return [...groups.values()]
      .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
      .map((group) => ({
        ...group,
        items: group.items.sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.label.localeCompare(b.label)),
        href: group.items[0]?.href ?? group.href
      }));
  }

  private isNavigationVisible(config: ModuleNavigationConfig, flags: ModuleFlags): boolean {
    if (config.visible === false) {
      return false;
    }

    return config.enabledKey ? flags[config.enabledKey] !== false : true;
  }

  private mergeItems(current: NavigationItemConfig[], next: NavigationItemConfig[]): NavigationItemConfig[] {
    const byHref = new Map(current.map((item) => [item.href, item]));

    for (const item of next) {
      byHref.set(item.href, item);
    }

    return [...byHref.values()];
  }

  private slug(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
}
