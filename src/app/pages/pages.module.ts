import { NgModule } from '@angular/core';
import { NbMenuModule } from '@nebular/theme';

import { ThemeModule } from '../@theme/theme.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PagesRoutingModule } from './pages-routing.module';
import { MiscellaneousModule } from './miscellaneous/miscellaneous.module';

import { TablesModule } from './tables/tables.module';
import { StatisticsModule } from './statistics/statistics.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';

import { PagesComponent } from './pages.component';

@NgModule({
  imports: [
    PagesRoutingModule,
    ThemeModule,
    TablesModule,
    NbMenuModule,
    DashboardModule,
    MiscellaneousModule,
    StatisticsModule,
  ],
  declarations: [
    PagesComponent,
  ],
})
export class PagesModule {
}
