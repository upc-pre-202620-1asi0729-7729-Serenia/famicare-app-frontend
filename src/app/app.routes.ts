import { Routes } from '@angular/router';
import { LoginViewComponent } from './iam/presentation/views/login-view/login-view.component';
import { RegisterViewComponent } from './iam/presentation/views/register-view/register-view.component';
import { ResetPasswordViewComponent } from './iam/presentation/views/reset-password-view/reset-password-view.component';
import { authGuard, guestGuard } from './iam/infrastructure/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginViewComponent,
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    component: RegisterViewComponent,
    canActivate: [guestGuard],
  },
  {
    path: 'reset-password',
    component: ResetPasswordViewComponent,
    canActivate: [guestGuard],
  },

  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./monitoring/presentation/views/dashboard-view/dashboard-view.component').then(
        (m) => m.DashboardViewComponent,
      ),
    data: { animation: 'DashboardPage' },
  },
  {
    path: 'monitoring/location',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./monitoring/presentation/views/location-view/location-view.component').then(
        (m) => m.LocationViewComponent,
      ),
    data: { animation: 'LocationPage' },
  },
  {
    path: 'monitoring/safe-zones',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./monitoring/presentation/views/safe-zones-view/safe-zones-view.component').then(
        (m) => m.SafeZonesViewComponent,
      ),
    data: { animation: 'SafeZonesPage' },
  },
  {
    path: 'alerts',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./alerts/presentation/views/alerts-view/alerts-view.component').then(
        (m) => m.AlertsViewComponent,
      ),
    data: { animation: 'AlertsPage' },
  },
  {
    path: 'care-network',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./care-network/presentation/views/care-network-view/care-network-view.component').then(
        (m) => m.CareNetworkViewComponent,
      ),
    data: { animation: 'CareNetworkPage' },
  },
  {
    path: 'activity',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./activity/presentation/views/activity-view/activity-view.component').then(
        (m) => m.ActivityViewComponent,
      ),
    data: { animation: 'ActivityPage' },
  },
  {
    path: 'devices',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./devices/presentation/views/devices-view/devices-view.component').then(
        (m) => m.DevicesViewComponent,
      ),
    data: { animation: 'DevicesPage' },
  },
  {
    path: 'account',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./account/presentation/views/account-view/account-view.component').then(
        (m) => m.AccountViewComponent,
      ),
    data: { animation: 'AccountPage' },
  },
  {
    path: 'help',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./account/presentation/views/help-view/help-view.component').then(
        (m) => m.HelpViewComponent,
      ),
    data: { animation: 'HelpPage' },
  },
  { path: '**', redirectTo: '' },
];
