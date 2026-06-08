import { Component, Input, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ResourceConfig } from '@core/models/resource-config';
import { ModuleRegistryService } from '@core/services/module-registry.service';
import { PageHeaderService } from '@core/services/page-header.service';
import { ResourceListComponent } from '@app/shared/resource-list/resource-list.component';

@Component({
  selector: 'app-resource-index',
  standalone: true,
  imports: [ResourceListComponent],
  templateUrl: './index.component.html'
})
export class ResourceIndexComponent implements OnInit {
  @Input() fixedKey?: string;
  readonly resource = signal<ResourceConfig | undefined>(undefined);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly modules: ModuleRegistryService,
    private readonly header: PageHeaderService
  ) {}

  ngOnInit(): void {
    this.modules.load().subscribe(() => this.resolveResource());
  }

  private resolveResource(): void {
    const key = this.fixedKey ?? this.route.snapshot.data['resourceKey'];
    const moduleName = this.route.snapshot.paramMap.get('module');
    const resourceName = this.route.snapshot.paramMap.get('resource');

    const selected =
      key ? this.modules.findByKey(String(key)) :
      moduleName && resourceName ? this.modules.findByRoute(moduleName, resourceName) :
      undefined;

    this.resource.set(selected);
    this.header.set(selected?.pluralLabel ?? 'Side ikke fundet', selected?.endpoint);
  }
}
