import { OrionAdminModel } from './orion-admin.model';

export type ModuleResourceAttributes = Record<string, string | number | boolean | null | object | unknown[]>;

export class ModuleResourceModel extends OrionAdminModel<ModuleResourceAttributes> {
  constructor(private readonly resourceName = '') {
    super();
  }

  public $resource(): string {
    return this.resourceName;
  }
}
