import { Component } from '@angular/core';
import { ResourceIndexComponent } from '../../../resource/pages/index/index.component';

@Component({
  selector: 'app-categories-index',
  standalone: true,
  imports: [ResourceIndexComponent],
  template: '<app-resource-index fixedKey="categories" />'
})
export class CategoriesIndexComponent {}
