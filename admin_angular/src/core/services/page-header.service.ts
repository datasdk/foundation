import { Injectable, signal } from '@angular/core';

export interface PageHeaderState {
  title: string;
  subtitle?: string;
}

@Injectable({ providedIn: 'root' })
export class PageHeaderService {
  readonly state = signal<PageHeaderState>({ title: 'Dashboard' });

  set(title: string, subtitle?: string): void {
    this.state.set({ title, subtitle });
    document.title = `${title} · DATAS CMS Admin`;
  }
}
