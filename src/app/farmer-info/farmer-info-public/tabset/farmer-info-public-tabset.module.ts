import { NgModule } from '@angular/core';
import { NbTabsetModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { FarmerInfoPublicTabsetComponent } from './farmer-info-public-tabset.component';
import { TabRewardsComponent } from './tab-rewards/tab-rewards.component';
import { TabFoundBlocksComponent } from './tab-found-blocks/tab-found-blocks.component';
import { TabPayoutsComponent } from './tab-payouts/tab-payouts.component';

@NgModule({
  imports: [
    NbTabsetModule,
    Ng2SmartTableModule,
  ],
  declarations: [
    FarmerInfoPublicTabsetComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
  ],
  exports: [
    NbTabsetModule,
    Ng2SmartTableModule,
    FarmerInfoPublicTabsetComponent,
    TabRewardsComponent,
    TabFoundBlocksComponent,
    TabPayoutsComponent,
  ],
})
export class FarmerInfoPublicTabsetModule {}
