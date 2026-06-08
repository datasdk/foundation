import { OrionAdminModel } from '../../resource/model/orion-admin.model';

export interface CategoryAttributes {
  name: string;
  type: string;
  description?: string;
  parent_id?: number | null;
  tags?: string[];
}

export class CategoryModel extends OrionAdminModel<CategoryAttributes> {
  public $resource(): string {
    return 'categories';
  }
}
