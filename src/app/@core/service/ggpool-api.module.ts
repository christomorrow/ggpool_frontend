import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GGPoolApiService } from './ggpool-api.service';

const SERVICES = [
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
