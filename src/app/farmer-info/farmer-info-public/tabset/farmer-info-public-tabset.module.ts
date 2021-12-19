import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NbTabsetModule, NbCardModule, NbTreeGridModule } from '@nebular/theme';
import { NgxEchartsModule } from 'ngx-echarts';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { StatisticsModule } from '../../../statistics/statistics.module';

import { ECommerceLegendChartComponent } from '../../../charts/legend-chart/legend-chart.component';
import { FarmerInfoPublicTabsetComponent } from './farmer-info-public-tabset.component';
import { HarvesterPartialSparklineComponent } from './tab-harvesters/partial-sparkline/harvester-partial-sparkline.component';
import { HarvesterSpaceSparklineComponent } from './tab-harvesters/space-sparkline/harvester-space-sparkline.component';
import { TabHarvestersComponent } from './tab-harvesters/tab-harvesters.component';
import { TabRewardsComponent } from './tab-rewards/tab-rewards.component';
import { TabFoundBlocksComponent } from './tab-found-blocks/tab-found-blocks.component';
import { TabPayoutsComponent } from './tab-payouts/tab-payouts.component';
import { TabFeesComponent } from './tab-fees/tab-fees.component';

@NgModule({
  imports: [
    CommonModule,
    NbTabsetModule,
    NbCardModule,
    NbTreeGridModule,
    NgxEchartsModule,
    Ng2SmartTableModule,
    StatisticsModule,
  ],
  declarations: [
    FarmerInfoPublicTabsetComponent,
    HarvesterPartialSparklineComponent,
    HarvesterSpaceSparklineComponent,
    TabHarvestersComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
  ],
  exports: [
    FarmerInfoPublicTabsetComponent,
    HarvesterPartialSparklineComponent,
    HarvesterSpaceSparklineComponent,
    TabHarvestersComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
  ],
})
export class FarmerInfoPublicTabsetModule {}
