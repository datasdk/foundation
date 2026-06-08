import { Component, DestroyRef, HostListener, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ModuleRegistryService } from '../../services/module-registry.service';
import { NavigationGroup, NavigationItemConfig } from '../../models/navigation-config';
import { IconComponent } from '@app/shared/icon/icon.component';
import { PageHeaderComponent } from '@app/shared/page-header/page-header.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, IconComponent, PageHeaderComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent implements OnInit {
  readonly menuOpen = signal(false);
  readonly showScrollTop = signal(false);
  readonly currentPath = signal(this.pathFromUrl(window.location.pathname));
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    readonly auth: AuthService,
    readonly modules: ModuleRegistryService,
    private readonly router: Router
  ) {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((event) => this.currentPath.set(this.pathFromUrl(event.urlAfterRedirects)));
  }

  ngOnInit(): void {
    this.modules.load().subscribe();
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.auth.logout().subscribe();
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  iconFor(icon: string): string {
    const map: Record<string, string> = {
      badge: 'shield',
      box: 'cart',
      card: 'cart',
      check: 'shield',
      device: 'file',
      file: 'file',
      globe: 'file',
      key: 'shield',
      link: 'file',
      list: 'file',
      map: 'file',
      message: 'mail',
      sound: 'file',
      spark: 'file',
      star: 'shield',
      tool: 'file',
      video: 'image',
      warning: 'file'
    };

    return map[icon] ?? icon;
  }

  isGroupActive(group: NavigationGroup): boolean {
    return group.items.some((item) => this.isItemActive(item));
  }

  isItemActive(item: NavigationItemConfig): boolean {
    const path = this.currentPath();
    const href = this.pathFromUrl(item.href);
    const base = href.replace(/\/index$/, '');

    return path === href || path.startsWith(`${base}/`);
  }

  shouldShowSubmenu(group: NavigationGroup): boolean {
    return group.items.length > 1 && this.isGroupActive(group);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.showScrollTop.set(window.scrollY > 260);
  }

  private pathFromUrl(url: string): string {
    return url.split('?')[0]?.split('#')[0] || '/';
  }
}
