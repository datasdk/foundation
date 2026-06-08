import { Component } from '@angular/core';
import { ResourceEditComponent } from '../../../resource/pages/edit/edit.component';

@Component({
  selector: 'app-users-edit',
  standalone: true,
  imports: [ResourceEditComponent],
  template: '<app-resource-edit fixedKey="users" />'
})
export class UsersEditComponent {}
