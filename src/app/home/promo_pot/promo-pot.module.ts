import { NgModule } from '@angular/core';
import { NbDialogModule, NbCardModule } from '@nebular/theme';
import { NbIconModule } from '@nebular/theme';
import { CommonModule } from '@angular/common';

import { SeeDetailComponent } from './see-detail/see-detail.component';
import { PromoPotComponent } from './promo-pot.component';

@NgModule({
  imports: [
    NbCardModule,
    NbDialogModule.forChild(),
    NbIconModule,
    CommonModule,
  ],
  declarations: [
    PromoPotComponent,
    SeeDetailComponent,
  ],
  exports: [PromoPotComponent],
})
export class PromoPotModule { }
