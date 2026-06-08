import { Component, Input, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ResourceConfig } from '@core/models/resource-config';
import { ModuleRegistryService } from '@core/services/module-registry.service';
import { PageHeaderService } from '@core/services/page-header.service';
import { ResourceFormComponent } from '@app/shared/resource-form/resource-form.component';

@Component({
  selector: 'app-resource-edit',
  standalone: true,
  imports: [ResourceFormComponent],
  templateUrl: './edit.component.html'
})
export class ResourceEditComponent implements OnInit {
  @Input() fixedKey?: string;
  readonly resource = signal<ResourceConfig | undefined>(undefined);
  readonly id = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly modules: ModuleRegistryService,
    private readonly header: PageHeaderService
  ) {}

  ngOnInit(): void {
    this.id.set(this.route.snapshot.paramMap.get('id'));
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
    this.header.set(selected ? `Rediger ${selected.label.toLowerCase()}` : 'Side ikke fundet', selected?.endpoint);
  }
}
