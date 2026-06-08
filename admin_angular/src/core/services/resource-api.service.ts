import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { environment } from '@env/environment';
import { ApiCollection, PaginatedMeta } from '../models/api-response';
import { ResourceConfig, ResourceFilter } from '../models/resource-config';

export type ResourceRecord = Record<string, unknown>;

export interface ResourceQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  direction?: 'asc' | 'desc';
  filter?: string;
}

@Injectable({ providedIn: 'root' })
export class ResourceApiService {
  constructor(private readonly http: HttpClient) {}

  index(resource: ResourceConfig, query: ResourceQuery = {}): Observable<ApiCollection<ResourceRecord>> {
    if (resource.supportsIndex === false) {
      return of(this.emptyCollection());
    }

    if ((query.search?.trim() || query.filter) && resource.supportsSearch !== false) {
      return this.search(resource, query);
    }

    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('limit', String(query.limit ?? 25));

    const sort = query.sort ?? resource.defaultSort;
    const direction = query.direction ?? resource.defaultDirection ?? 'asc';

    if (sort) {
      params = params.set('sort', sort).set('direction', direction);
    }

    return this.http.get<unknown>(this.url(resource), { params }).pipe(
      map((response) => this.normalizeCollection(response)),
      catchError(() => of(this.emptyCollection()))
    );
  }

  search(resource: ResourceConfig, query: ResourceQuery | string): Observable<ApiCollection<ResourceRecord>> {
    if (resource.supportsSearch === false) {
      return this.index(resource, typeof query === 'string' ? { search: query } : query);
    }

    const normalized = typeof query === 'string' ? { search: query } : query;
    const searchValue = normalized.search?.trim();

    if (!searchValue && !normalized.filter) {
      return this.index(resource, normalized);
    }

    return this.http.post<unknown>(`${this.url(resource)}/search`, this.searchPayload(resource, normalized)).pipe(
      map((response) => this.normalizeCollection(response)),
      catchError(() => of(this.emptyCollection()))
    );
  }

  show(resource: ResourceConfig, id: string | number): Observable<ResourceRecord> {
    return this.http.get<unknown>(`${this.url(resource)}/${id}`).pipe(
      map((response) => this.normalizeEntity(response))
    );
  }

  create(resource: ResourceConfig, payload: ResourceRecord): Observable<ResourceRecord> {
    return this.http.post<unknown>(this.url(resource), payload).pipe(
      map((response) => this.normalizeEntity(response))
    );
  }

  update(resource: ResourceConfig, id: string | number, payload: ResourceRecord): Observable<ResourceRecord> {
    return this.http.patch<unknown>(`${this.url(resource)}/${id}`, payload).pipe(
      map((response) => this.normalizeEntity(response))
    );
  }

  destroy(resource: ResourceConfig, id: string | number, force = false): Observable<void> {
    const params = force ? new HttpParams().set('force', 'true') : undefined;

    return this.http.delete<void>(`${this.url(resource)}/${id}`, { params });
  }

  bulkDestroy(resource: ResourceConfig, ids: Array<string | number>, force = false): Observable<void[]> {
    return ids.length ? this.http.delete<void[]>(`${this.url(resource)}/batch`, {
      body: { resources: ids, force },
      params: force ? new HttpParams().set('force', 'true') : undefined
    }).pipe(
      catchError(() => {
        const requests = ids.map((id) => this.destroy(resource, id, force));
        return requests.length ? forkJoin(requests) : of([]);
      })
    ) : of([]);
  }

  restore(resource: ResourceConfig, ids: Array<string | number>): Observable<ResourceRecord[]> {
    if (!ids.length) {
      return of([]);
    }

    return this.http.post<unknown>(`${this.url(resource)}/batch/restore`, { resources: ids }).pipe(
      map((response) => this.normalizeCollection(response).data),
      catchError(() => of([]))
    );
  }

  latestUsers(limit = 5): Observable<ResourceRecord[]> {
    const users = {
      endpoint: '/users',
      defaultSort: 'created_at',
      defaultDirection: 'desc'
    } as ResourceConfig;

    return this.index(users, { limit, sort: 'created_at', direction: 'desc' }).pipe(
      map((response) => response.data.slice(0, limit)),
      catchError(() => of([]))
    );
  }

  private url(resource: ResourceConfig): string {
    return `${environment.apiBaseUrl}${resource.endpoint}`;
  }

  private normalizeCollection(response: unknown): ApiCollection<ResourceRecord> {
    if (Array.isArray(response)) {
      return { data: response.filter(this.isRecord) };
    }

    if (this.isRecord(response) && Array.isArray(response['data'])) {
      return {
        data: response['data'].filter(this.isRecord),
        meta: this.normalizeMeta(response['meta'] ?? response)
      };
    }

    return { data: [] };
  }

  private emptyCollection(): ApiCollection<ResourceRecord> {
    return {
      data: [],
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 25,
        total: 0
      }
    };
  }

  private normalizeEntity(response: unknown): ResourceRecord {
    if (this.isRecord(response) && this.isRecord(response['data'])) {
      return response['data'];
    }

    return this.isRecord(response) ? response : {};
  }

  private isRecord(value: unknown): value is ResourceRecord {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  private normalizeMeta(value: unknown): PaginatedMeta | undefined {
    if (!this.isRecord(value)) {
      return undefined;
    }

    return {
      current_page: this.numberValue(value['current_page']),
      last_page: this.numberValue(value['last_page']),
      per_page: this.numberValue(value['per_page']),
      total: this.numberValue(value['total'])
    };
  }

  private numberValue(value: unknown): number | undefined {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  private searchPayload(resource: ResourceConfig, query: ResourceQuery): ResourceRecord {
    const filter = this.activeFilter(resource, query.filter);
    const payload: ResourceRecord = {
      page: query.page ?? 1,
      limit: query.limit ?? 25,
      sort: [{
        field: query.sort ?? resource.defaultSort ?? 'id',
        direction: query.direction ?? resource.defaultDirection ?? 'asc'
      }]
    };

    if (query.search?.trim()) {
      payload['search'] = { value: query.search.trim() };
    }

    if (filter?.scope) {
      payload['scopes'] = [{ name: filter.scope, parameters: filter.scopeParameters ?? [] }];
    } else if (filter?.field) {
      payload['filters'] = [{
        field: filter.field,
        operator: filter.operator ?? '=',
        value: filter.value ?? null
      }];
    }

    return payload;
  }

  private activeFilter(resource: ResourceConfig, key?: string): ResourceFilter | undefined {
    return resource.filters?.find((filter) => filter.key === key);
  }
}
