import { Component } from '@angular/core';
import { ResourceCreateComponent } from '../../../resource/pages/create/create.component';

@Component({
  selector: 'app-users-create',
  standalone: true,
  imports: [ResourceCreateComponent],
  template: '<app-resource-create fixedKey="users" />'
})
export class UsersCreateComponent {}
