import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NbTabsetModule, NbCardModule, NbTreeGridModule, NbTooltipModule, NbIconModule } from '@nebular/theme';
import { NgxEchartsModule } from 'ngx-echarts';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import {ClipboardModule} from '@angular/cdk/clipboard';

import { StatisticsModule } from '../../../statistics/statistics.module';

import { ECommerceLegendChartComponent } from '../../../charts/legend-chart/legend-chart.component';
import { FarmerInfoPublicTabsetComponent } from './farmer-info-public-tabset.component';
import { HarvesterAggregatePointChartComponent } from './tab-harvesters/aggregate-point-chart/harvester-aggregate-point-chart.component';
import { HarvesterPartialSparklineComponent } from './tab-harvesters/partial-sparkline/harvester-partial-sparkline.component';
import { HarvesterSpaceSparklineComponent } from './tab-harvesters/space-sparkline/harvester-space-sparkline.component';
import { TabHarvestersComponent } from './tab-harvesters/tab-harvesters.component';
import { TabRewardsComponent } from './tab-rewards/tab-rewards.component';
import { TabFoundBlocksComponent } from './tab-found-blocks/tab-found-blocks.component';
import { TabPayoutsComponent } from './tab-payouts/tab-payouts.component';
import { TabFeesComponent } from './tab-fees/tab-fees.component';
import { FeePiChartComponent } from './tab-fees/fee-pi-chart/fee-pi-chart.component';
import { TextLiveCellComponent } from './tab-harvesters/text-live-cell/text-live-cell.component';
import { PromoMicroPotComponent } from './promo-micro-pot/promo-micro-pot.component';


@NgModule({
  imports: [
    CommonModule,
    NbTabsetModule,
    NbCardModule,
    NbTreeGridModule,
    NgxEchartsModule,
    Ng2SmartTableModule,
    StatisticsModule,
    NbTooltipModule,
    NbIconModule,
    ClipboardModule,
  ],
  declarations: [
    FarmerInfoPublicTabsetComponent,
    HarvesterAggregatePointChartComponent,
    HarvesterPartialSparklineComponent,
    HarvesterSpaceSparklineComponent,
    TabHarvestersComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
    FeePiChartComponent,
    TextLiveCellComponent,
    PromoMicroPotComponent,
  ],
  exports: [
    FarmerInfoPublicTabsetComponent,
    HarvesterAggregatePointChartComponent,
    HarvesterPartialSparklineComponent,
    HarvesterSpaceSparklineComponent,
    TextLiveCellComponent,
    TabHarvestersComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
    FeePiChartComponent,
    PromoMicroPotComponent,
  ],
})
export class FarmerInfoPublicTabsetModule {}
