import { Component } from '@angular/core';
import { ResourceCreateComponent } from '../../../resource/pages/create/create.component';

@Component({
  selector: 'app-roles-create',
  standalone: true,
  imports: [ResourceCreateComponent],
  template: '<app-resource-create fixedKey="roles" />'
})
export class RolesCreateComponent {}
