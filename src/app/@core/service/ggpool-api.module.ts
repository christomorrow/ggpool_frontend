import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GGPoolAccountService } from './ggpool-account.service';
import { GGPoolApiService } from './ggpool-api.service';

const SERVICES = [
  GGPoolAccountService,
  GGPoolApiService,
];

@NgModule({
  imports: [
    CommonModule,
  ],
  providers: [
    ...SERVICES,
  ],
})
export class GGPoolApiModule {
  static forRoot(): ModuleWithProviders<GGPoolApiModule> {
    return {
      ngModule: GGPoolApiModule,
      providers: [
        ...SERVICES,
      ],
    };
  }
}
