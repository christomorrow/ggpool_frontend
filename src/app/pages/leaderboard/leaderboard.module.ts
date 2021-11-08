import { NgModule } from '@angular/core';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import {
  NbButtonModule,
  NbCardModule,
  NbUserModule,
  NbIconModule,
  NbSelectModule,
  NbListModule,
} from '@nebular/theme';

import { ChartModule } from 'angular2-chartjs';
import { NgxEchartsModule } from 'ngx-echarts';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';

import { ThemeModule } from '../../@theme/theme.module';
import { TablesModule } from '../tables/tables.module';

import { LeaderboardComponent } from './leaderboard.component';

// TODO: Clean up imports. We probably don't need any charts at a minimum.
@NgModule({
  imports: [
    ThemeModule,
    TablesModule,
    NbCardModule,
    NbUserModule,
    NbButtonModule,
    NbIconModule,
    NbSelectModule,
    NbListModule,
    LeafletModule,
    Ng2SmartTableModule,
  ],
  declarations: [
    LeaderboardComponent,
  ],
  providers: [

  ],
})
export class LeaderboardModule { }
