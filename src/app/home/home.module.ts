import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NbLayoutModule, NbCardModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../@theme/theme.module';

import { IntroModule } from './intro/intro.module';
import { PromoPotModule } from './promo_pot/promo-pot.module';
import { StatisticsModule } from '../statistics/statistics.module';
import { CommonModule } from '../common/common.module';

import { HomeComponent } from './home.component';

@NgModule({
  imports: [
    RouterModule,
    NbLayoutModule,
    NbCardModule,
    Ng2SmartTableModule,
    ThemeModule,
    StatisticsModule,
    IntroModule,
    CommonModule,
    PromoPotModule,
  ],
  declarations: [
    HomeComponent,
  ],
  exports: [
    HomeComponent,
  ],
})
export class HomeModule { }
