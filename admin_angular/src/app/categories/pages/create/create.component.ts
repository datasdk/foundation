import { Component } from '@angular/core';
import { ResourceCreateComponent } from '../../../resource/pages/create/create.component';

@Component({
  selector: 'app-categories-create',
  standalone: true,
  imports: [ResourceCreateComponent],
  template: '<app-resource-create fixedKey="categories" />'
})
export class CategoriesCreateComponent {}
