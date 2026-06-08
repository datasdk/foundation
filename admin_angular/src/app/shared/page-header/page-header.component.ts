import { Component } from '@angular/core';
import { PageHeaderService } from '@core/services/page-header.service';

@Component({
  selector: 'app-page-header',
  standalone: true,
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss'
})
export class PageHeaderComponent {
  constructor(readonly header: PageHeaderService) {}
}
