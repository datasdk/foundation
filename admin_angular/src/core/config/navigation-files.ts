import { ModuleNavigationConfig } from '../models/navigation-config';

const navigationFiles = import.meta.glob<ModuleNavigationConfig>('../../app/**/config/navigation.json', {
  eager: true,
  import: 'default'
});

export const NAVIGATION_FILES: ModuleNavigationConfig[] = Object.entries(navigationFiles)
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([, navigation]) => navigation);
