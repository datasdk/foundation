import { Component } from '@angular/core';
import { ResourceEditComponent } from '../../../resource/pages/edit/edit.component';

@Component({
  selector: 'app-roles-edit',
  standalone: true,
  imports: [ResourceEditComponent],
  template: '<app-resource-edit fixedKey="roles" />'
})
export class RolesEditComponent {}
