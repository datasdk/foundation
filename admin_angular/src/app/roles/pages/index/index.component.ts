import { Component } from '@angular/core';
import { ResourceIndexComponent } from '../../../resource/pages/index/index.component';

@Component({
  selector: 'app-roles-index',
  standalone: true,
  imports: [ResourceIndexComponent],
  template: '<app-resource-index fixedKey="roles" />'
})
export class RolesIndexComponent {}
