export interface NavigationItemConfig {
  label: string;
  href: string;
  resourceKey?: string;
  order?: number;
  visible?: boolean;
}

export interface ModuleNavigationConfig {
  module: string;
  label: string;
  groupKey?: string;
  enabledKey?: string;
  icon?: string;
  order?: number;
  visible?: boolean;
  items: NavigationItemConfig[];
}

export interface NavigationGroup {
  key: string;
  label: string;
  icon: string;
  href: string;
  order: number;
  items: NavigationItemConfig[];
}
