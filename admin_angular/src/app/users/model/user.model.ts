import { OrionAdminModel } from '../../resource/model/orion-admin.model';

export interface UserAttributes {
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email: string;
  type?: string;
  image?: string;
  active?: boolean;
}

export class UserModel extends OrionAdminModel<UserAttributes> {
  public $resource(): string {
    return 'users';
  }
}
