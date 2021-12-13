import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NbLayoutModule, NbCardModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../@theme/theme.module';

import { IntroModule } from './intro/intro.module';
import { StatisticsModule } from '../statistics/statistics.module';

import { DashboardComponent } from './dashboard.component';
import { TableAnchorCellComponent } from './table/table-anchor-cell.component';

@NgModule({
  imports: [
    RouterModule,
    NbLayoutModule,
    NbCardModule,
    Ng2SmartTableModule,
    ThemeModule,
    StatisticsModule,
    IntroModule,
  ],
  declarations: [
    DashboardComponent,
    TableAnchorCellComponent,
  ],
})
export class DashboardModule { }
