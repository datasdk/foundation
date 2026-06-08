import { Component } from '@angular/core';
import { ResourceIndexComponent } from '../../../resource/pages/index/index.component';

@Component({
  selector: 'app-users-index',
  standalone: true,
  imports: [ResourceIndexComponent],
  template: '<app-resource-index fixedKey="users" />'
})
export class UsersIndexComponent {}
