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

import { AccountSettingsComponent } from './account/settings/account-settings.component';
import { AccountResetPasswordComponent } from './account/reset-password/account-reset-password.component';
import { HomeComponent } from './home/home.component';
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
    component: HomeComponent,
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
  {
    path: 'account',
    component: NbAuthComponent,
    children: [
      {
        path: 'settings',
        component: AccountSettingsComponent,
      },
    ],
  },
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
