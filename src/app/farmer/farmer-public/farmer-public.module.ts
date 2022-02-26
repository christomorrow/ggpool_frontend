import { NgModule } from '@angular/core';
import { NbLayoutModule, NbCardModule, NbTabsetModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { NbSecurityModule } from '@nebular/security';
import { ThemeModule } from '../../@theme/theme.module';
import { FarmerPublicTabsetModule } from './tabset/farmer-public-tabset.module';

import { FarmerPublicComponent } from './farmer-public.component';

@NgModule({
  imports: [
    NbLayoutModule,
    NbCardModule,
    NbTabsetModule,
    Ng2SmartTableModule,
    ThemeModule,
    FarmerPublicTabsetModule,
    NbSecurityModule,
  ],
  declarations: [
    FarmerPublicComponent,
  ],
})
export class FarmerPublicModule {}
