import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { FarmerTableCellComponent } from './table/farmer-table-cell.component';

@NgModule({
  imports: [
    RouterModule,
  ],
  declarations: [
    FarmerTableCellComponent,
  ],
})
export class CommonModule { }
