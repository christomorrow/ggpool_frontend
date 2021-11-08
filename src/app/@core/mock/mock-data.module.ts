import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PeriodsService } from './periods.service';
import { PoolNetspaceChartService } from './pool-netspace-chart.service';
import { UserService } from './users.service';

const SERVICES = [
  PeriodsService,
  PoolNetspaceChartService,
  UserService,
];

@NgModule({
  imports: [
    CommonModule,
  ],
  providers: [
    ...SERVICES,
  ],
})
export class MockDataModule {
  static forRoot(): ModuleWithProviders<MockDataModule> {
    return {
      ngModule: MockDataModule,
      providers: [
        ...SERVICES,
      ],
    };
  }
}
