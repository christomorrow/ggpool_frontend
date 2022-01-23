import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule as AngCommon } from '@angular/common';

import { LinkedTableCellComponent } from './table/linked-table-cell.component';

@NgModule({
  imports: [
    RouterModule,
    AngCommon,
  ],
  declarations: [
    LinkedTableCellComponent,
  ],
})
export class CommonModule { }
