export interface Category {
  id?: number;
  name: string;
  type: string;
  description?: string;
  parent_id?: number | null;
  sorting?: number;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CategoryPayload {
  name: string;
  type: string;
  description?: string;
  parent_id?: number | null;
  tags?: string[];
}
