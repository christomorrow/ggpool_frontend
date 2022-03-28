import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NbTabsetModule, NbCardModule, NbTreeGridModule, NbTooltipModule, NbIconModule, NbButtonModule } from '@nebular/theme';
import { NgxEchartsModule } from 'ngx-echarts';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import { ClipboardModule } from '@angular/cdk/clipboard';

import { StatisticsModule } from '../../../statistics/statistics.module';
import { TabHarvestersModule } from './tab-harvesters/tab-harvesters.module';
import { ThemeModule } from '../../../@theme/theme.module';

import { TabRewardsComponent } from './tab-rewards/tab-rewards.component';
import { TabFoundBlocksComponent } from './tab-found-blocks/tab-found-blocks.component';
import { TabPayoutsComponent } from './tab-payouts/tab-payouts.component';
import { TabFeesComponent } from './tab-fees/tab-fees.component';
import { FeePiChartComponent } from './tab-fees/fee-pi-chart/fee-pi-chart.component';
import { PromoMicroPotComponent } from './promo-micro-pot/promo-micro-pot.component';
import { FarmerPublicTabsetComponent } from './farmer-public-tabset.component';


@NgModule({
  imports: [
    CommonModule,
    NbTabsetModule,
    NbCardModule,
    NbTreeGridModule,
    NgxEchartsModule,
    Ng2SmartTableModule,
    NbTooltipModule,
    NbIconModule,
    ClipboardModule,
    TabHarvestersModule,
    StatisticsModule,
    ThemeModule,
    NbButtonModule,
  ],
  declarations: [
    FarmerPublicTabsetComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
    FeePiChartComponent,
    PromoMicroPotComponent,
  ],
  exports: [
    FarmerPublicTabsetComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
    TabFeesComponent,
    FeePiChartComponent,
    PromoMicroPotComponent,
  ],
})
export class FarmerPublicTabsetModule {}
