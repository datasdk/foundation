import { ResourceConfig } from '@core/models/resource-config';

export interface ResourcePageContext {
  resource: ResourceConfig;
  id?: string | number | null;
}
