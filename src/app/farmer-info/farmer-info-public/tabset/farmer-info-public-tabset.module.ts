import { NgModule } from '@angular/core';
import { NbTabsetModule, NbCardModule } from '@nebular/theme';
import { NgxEchartsModule } from 'ngx-echarts';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { StatisticsModule } from '../../../statistics/statistics.module';

import { ECommerceLegendChartComponent } from '../../../charts/legend-chart/legend-chart.component';
import { FarmerInfoPublicTabsetComponent } from './farmer-info-public-tabset.component';
import { TabHarvestersComponent } from './tab-harvesters/tab-harvesters.component';
import { TabRewardsComponent } from './tab-rewards/tab-rewards.component';
import { TabFoundBlocksComponent } from './tab-found-blocks/tab-found-blocks.component';
import { TabPayoutsComponent } from './tab-payouts/tab-payouts.component';
import { TabFeesComponent } from './tab-fees/tab-fees.component';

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
    TabHarvestersComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
  ],
  exports: [
    FarmerInfoPublicTabsetComponent,
    TabHarvestersComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
  ],
})
export class FarmerInfoPublicTabsetModule {}
