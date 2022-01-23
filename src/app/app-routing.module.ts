import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  NbAuthComponent,
  NbLoginComponent,
  NbLogoutComponent,
  NbRegisterComponent,
  NbRequestPasswordComponent,
  NbResetPasswordComponent,
} from '@nebular/auth';

import { DashboardComponent } from './dashboard/dashboard.component';
import { LeaderboardComponent } from './leaderboard/leaderboard.component';
import { StatisticsComponent } from './statistics/statistics.component';
import { TermsComponent } from './statements/terms/terms.component';
import { PrivacyComponent } from './statements/privacy/privacy.component';
import { AboutComponent } from './statements/about/about.component';
import { FaqComponent } from './statements/faq/faq.component';
import { FeesComponent } from './statements/fees/fees.component';
import { FarmerInfoPublicComponent } from './farmer-info/farmer-info-public/farmer-info-public.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
  },
  {
    path: 'leaderboard',
    component: LeaderboardComponent,
  },
  {
    path: 'statistics',
    component: StatisticsComponent,
  },
  {
    path: 'farmer/:launcher_id',
    component: FarmerInfoPublicComponent,
  },
  {
    // TODO: The FarmerInfoPublicComponent is a placeholder. We should create
    // a corresponding FarmerInfoPrivateComponent and use that.
    path: 'farmer/private/:launcher_id',
    component: FarmerInfoPublicComponent,
  },
  {
    path: 'statements',
    children: [
      {
        path: 'terms',
        component: TermsComponent,
      },
      {
        path: 'privacy',
        component: PrivacyComponent,
      },
      {
        path: 'fees',
        component: FeesComponent,
      },
      {
        path: 'about',
        component: AboutComponent,
      },
      {
        path: 'faq',
        component: FaqComponent,
      },
    ],
  },

  /* TODO: We are disabling this for production since we don't want to expose
   * example components provided by ngx-admin. Re-enable this for development
   * when we start working on authentication again.

  {
    path: 'auth',
    component: NbAuthComponent,
    children: [
      {
        path: '',
        component: NbLoginComponent,
      },
      {
        path: 'login',
        component: NbLoginComponent,
      },
      {
        path: 'register',
        component: NbRegisterComponent,
      },
      {
        path: 'logout',
        component: NbLogoutComponent,
      },
      {
        path: 'request-password',
        component: NbRequestPasswordComponent,
      },
      {
        path: 'reset-password',
        component: NbResetPasswordComponent,
      },
    ],
  },

  */

  { path: '**', redirectTo: '' },
];

const config: ExtraOptions = {
  useHash: false,
};

@NgModule({
  imports: [RouterModule.forRoot(routes, config)],
  exports: [RouterModule],
})
export class AppRoutingModule {
}
