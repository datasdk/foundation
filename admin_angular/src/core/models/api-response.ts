export interface PaginatedMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
}

export interface ApiCollection<T> {
  data: T[];
  meta?: PaginatedMeta;
}

export type ApiEntity<T> = T | { data: T };
