import { Routes } from '@angular/router';
import { AdminLayoutComponent } from '@core/layout/admin-layout/admin-layout.component';
import { authGuard } from '@core/services/auth.guard';
import { LoginComponent } from './auth/pages/login/login.component';
import { CategoriesCreateComponent } from './categories/pages/create/create.component';
import { CategoriesEditComponent } from './categories/pages/edit/edit.component';
import { CategoriesIndexComponent } from './categories/pages/index/index.component';
import { DashboardIndexComponent } from './dashboard/pages/index/index.component';
import { ResourceCreateComponent } from './resource/pages/create/create.component';
import { ResourceEditComponent } from './resource/pages/edit/edit.component';
import { ResourceIndexComponent } from './resource/pages/index/index.component';
import { RolesCreateComponent } from './roles/pages/create/create.component';
import { RolesEditComponent } from './roles/pages/edit/edit.component';
import { RolesIndexComponent } from './roles/pages/index/index.component';
import { UsersCreateComponent } from './users/pages/create/create.component';
import { UsersEditComponent } from './users/pages/edit/edit.component';
import { UsersIndexComponent } from './users/pages/index/index.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardIndexComponent },
      { path: 'users/index', component: UsersIndexComponent },
      { path: 'users/create', component: UsersCreateComponent },
      { path: 'users/edit/:id', component: UsersEditComponent },
      { path: 'roles/index', component: RolesIndexComponent },
      { path: 'roles/create', component: RolesCreateComponent },
      { path: 'roles/edit/:id', component: RolesEditComponent },
      { path: 'categories/index', component: CategoriesIndexComponent },
      { path: 'categories/create', component: CategoriesCreateComponent },
      { path: 'categories/edit/:id', component: CategoriesEditComponent },
      { path: 'modules/:module/:resource/index', component: ResourceIndexComponent },
      { path: 'modules/:module/:resource/create', component: ResourceCreateComponent },
      { path: 'modules/:module/:resource/edit/:id', component: ResourceEditComponent }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
