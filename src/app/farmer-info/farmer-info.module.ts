import { NgModule } from '@angular/core';
import { NbLayoutModule, NbCardModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../@theme/theme.module';
import { FarmerInfoPublicModule } from './farmer-info-public/farmer-info-public.module';

@NgModule({
  imports: [
    ThemeModule,
    NbLayoutModule,
    NbCardModule,
    Ng2SmartTableModule,
    FarmerInfoPublicModule,
  ],
  declarations: [],
})
export class FarmerInfoModule { }
