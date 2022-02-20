/**
 * @license
 * Copyright Akveo. All Rights Reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { CommonModule } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { CoreModule } from './@core/core.module';
import { ThemeModule } from './@theme/theme.module';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import {
  NbChatModule,
  NbDatepickerModule,
  NbDialogModule,
  NbMenuModule,
  NbSidebarModule,
  NbToastrModule,
  NbWindowModule,
} from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';

import { ChartsModule } from './charts/charts.module';
import { AccountModule } from './account/account.module';
import { HomeModule } from './home/home.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { StatementsModule } from './statements/statements.module';
import { StatisticsModule } from './statistics/statistics.module';
import { FarmerInfoModule } from './farmer-info/farmer-info.module';

@NgModule({
  declarations: [AppComponent],
  imports: [
    CommonModule,
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,
    NbSidebarModule.forRoot(),
    NbMenuModule.forRoot(),
    NbDatepickerModule.forRoot(),
    NbDialogModule.forRoot(),
    NbWindowModule.forRoot(),
    NbToastrModule.forRoot(),
    NbChatModule.forRoot({
      messageGoogleMapKey: 'AIzaSyA_wNuCzia92MAmdLRzmqitRGvCF7wCZPY',
    }),
    NbEvaIconsModule,
    CoreModule.forRoot(),
    ThemeModule.forRoot(),
    ChartsModule,
    AccountModule,
    HomeModule,
    LeaderboardModule,
    StatementsModule,
    StatisticsModule,
    FarmerInfoModule,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
}
