import { Component } from '@angular/core';
import { ResourceEditComponent } from '../../../resource/pages/edit/edit.component';

@Component({
  selector: 'app-categories-edit',
  standalone: true,
  imports: [ResourceEditComponent],
  template: '<app-resource-edit fixedKey="categories" />'
})
export class CategoriesEditComponent {}
