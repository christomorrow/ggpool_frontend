import { NgModule } from '@angular/core';
import { NbTabsetModule, NbCardModule } from '@nebular/theme';
import { NgxEchartsModule } from 'ngx-echarts';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { StatisticsModule } from '../../../statistics/statistics.module';

import { ECommerceLegendChartComponent } from '../../../charts/legend-chart/legend-chart.component';
import { FarmerInfoPublicTabsetComponent } from './farmer-info-public-tabset.component';
import { TabRewardsComponent } from './tab-rewards/tab-rewards.component';
import { TabFoundBlocksComponent } from './tab-found-blocks/tab-found-blocks.component';
import { TabPayoutsComponent } from './tab-payouts/tab-payouts.component';

@NgModule({
  imports: [
    NbTabsetModule,
    NbCardModule,
    NgxEchartsModule,
    Ng2SmartTableModule,
    StatisticsModule,
  ],
  declarations: [
    FarmerInfoPublicTabsetComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
  ],
  exports: [
    FarmerInfoPublicTabsetComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
  ],
})
export class FarmerInfoPublicTabsetModule {}
