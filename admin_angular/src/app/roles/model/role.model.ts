import { OrionAdminModel } from '../../resource/model/orion-admin.model';

export interface RoleAttributes {
  name: string;
  guard_name?: string;
}

export class RoleModel extends OrionAdminModel<RoleAttributes> {
  public $resource(): string {
    return 'roles';
  }
}
