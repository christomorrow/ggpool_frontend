import { NgModule } from '@angular/core';
import { NbLayoutModule, NbCardModule, NbTabsetModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../../@theme/theme.module';
import { FarmerInfoPublicComponent } from './farmer-info-public.component';

@NgModule({
  imports: [
    NbLayoutModule,
    NbCardModule,
    NbTabsetModule,
    Ng2SmartTableModule,
    ThemeModule,
  ],
  declarations: [
    FarmerInfoPublicComponent,
  ],
})
export class FarmerInfoPublicModule { }
