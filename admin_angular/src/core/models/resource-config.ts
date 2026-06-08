export type FieldType = 'text' | 'email' | 'password' | 'number' | 'textarea' | 'boolean' | 'date' | 'datetime' | 'json' | 'select';

export interface FieldOption {
  label: string;
  value: string | number | boolean;
}

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  readonly?: boolean;
  options?: FieldOption[];
}

export interface ResourceFilter {
  key: string;
  label: string;
  field?: string;
  operator?: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'like';
  value?: string | number | boolean | null;
  scope?: string;
  scopeParameters?: unknown[];
}

export interface ResourceConfig {
  key: string;
  module: string;
  label: string;
  pluralLabel: string;
  endpoint: string;
  routeBase: string;
  icon: string;
  fields: FieldConfig[];
  columns: string[];
  searchable?: string[];
  filters?: ResourceFilter[];
  defaultSort?: string;
  defaultDirection?: 'asc' | 'desc';
  supportsIndex?: boolean;
  supportsSearch?: boolean;
  supportsCreate?: boolean;
  supportsEdit?: boolean;
  supportsDelete?: boolean;
  supportsForceDelete?: boolean;
  supportsRestore?: boolean;
}

export type ModuleFlags = Record<string, boolean>;
