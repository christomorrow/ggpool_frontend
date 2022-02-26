import { NgModule } from '@angular/core';
import { NbLayoutModule, NbCardModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../@theme/theme.module';
import { FarmerPublicModule } from './farmer-public/farmer-public.module';

@NgModule({
  imports: [
    ThemeModule,
    NbLayoutModule,
    NbCardModule,
    Ng2SmartTableModule,
    FarmerPublicModule,
  ],
  declarations: [],
})
export class FarmerModule { }
