import { Model } from '@tailflow/laravel-orion/lib/model';

export interface PersistedAttributes {
  id: number;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export abstract class OrionAdminModel<TAttributes extends object> extends Model<TAttributes, PersistedAttributes> {}
