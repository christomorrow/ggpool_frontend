import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';
import {
  NbTabsetModule, NbCardModule, NbTreeGridModule, NbTooltipModule, NbIconModule, NbButtonModule,
  NbDialogModule, NbLayoutModule, NbToggleModule, NbInputModule, NbAlertModule,
} from '@nebular/theme';

import { Ng2SmartTableModule } from 'ng2-smart-table';
import { NgxEchartsModule } from 'ngx-echarts';
import { NbSecurityModule } from '@nebular/security';
import { FormsModule } from '@angular/forms';

import { ThemeModule } from '../../../../@theme/theme.module';
import { StatisticsModule } from '../../../../statistics/statistics.module';


import { HarvesterAggregatePointChartComponent } from './overview-harvester/aggregate-point-chart/harvester-aggregate-point-chart.component';
import { DetailedHarvesterComponent } from './detailed-harvester/detailed-harvester.component';
import { SettingDialogComponent } from './detailed-harvester/harvester-setting/setting-dialog.component';
import { OverviewHarvesterComponent } from './overview-harvester/overview-harvester.component';
import { HarvesterPartialSparklineComponent } from './partial-sparkline/harvester-partial-sparkline.component';
import { TextLiveCellComponent } from './overview-harvester/table-cell/text-live-cell.component';
import { HarvesterIdCellComponent } from './overview-harvester/table-cell/harvester-id-cell.component';
import { TabHarvestersComponent } from './tab-harvesters.component';
import { ClipboardModule } from '@angular/cdk/clipboard';

@NgModule({
  imports: [
    NbLayoutModule,
    NbToggleModule,
    NbInputModule,
    NbButtonModule,
    NgxEchartsModule,
    CommonModule,
    NbTabsetModule,
    NbCardModule,
    NbTreeGridModule,
    Ng2SmartTableModule,
    StatisticsModule,
    NbTooltipModule,
    NbIconModule,
    ClipboardModule,
    NbDialogModule.forChild(),
    ThemeModule,
    NbSecurityModule,
    FormsModule,
    NbAlertModule,
  ],
  declarations: [
    HarvesterAggregatePointChartComponent,
    HarvesterPartialSparklineComponent,
    TextLiveCellComponent,
    DetailedHarvesterComponent,
    OverviewHarvesterComponent,
    TabHarvestersComponent,
    HarvesterIdCellComponent,
    SettingDialogComponent,
  ],
  exports: [
    HarvesterAggregatePointChartComponent,
    HarvesterPartialSparklineComponent,
    TextLiveCellComponent,
    DetailedHarvesterComponent,
    OverviewHarvesterComponent,
    TabHarvestersComponent,
    HarvesterIdCellComponent,
    SettingDialogComponent,
  ],
})
export class TabHarvestersModule {}
