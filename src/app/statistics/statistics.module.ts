import { NgModule } from '@angular/core';
import {
  NbButtonModule,
  NbCardModule,
  NbProgressBarModule,
  NbTabsetModule,
  NbUserModule,
  NbIconModule,
  NbSelectModule,
  NbListModule,
} from '@nebular/theme';
import { ChartModule } from 'angular2-chartjs';
import { NgxEchartsModule } from 'ngx-echarts';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';

import { ThemeModule } from '../@theme/theme.module';

import { ECommerceLegendChartComponent } from '../charts/legend-chart/legend-chart.component';

import { StatisticsComponent } from './statistics.component';
import { PoolNetspaceChartComponent } from './charts/pool-netspace-chart.component';
import { BlocksFoundChartComponent } from './charts/blocks-found-chart.component';

@NgModule({
  imports: [
    ThemeModule,
    NbCardModule,
    NbUserModule,
    NbButtonModule,
    NbIconModule,
    NbTabsetModule,
    NbSelectModule,
    NbListModule,
    ChartModule,
    NbProgressBarModule,
    NgxEchartsModule,
    NgxChartsModule,
    LeafletModule,
  ],
  declarations: [
    ECommerceLegendChartComponent,
    StatisticsComponent,
    PoolNetspaceChartComponent,
    BlocksFoundChartComponent,
  ],
  exports: [
    ECommerceLegendChartComponent,
    StatisticsComponent,
    PoolNetspaceChartComponent,
    BlocksFoundChartComponent,
  ],
})
export class StatisticsModule { }
