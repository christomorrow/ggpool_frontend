import { Component, OnInit, ViewChild } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { interval, Subscription } from 'rxjs';
import { NbDialogService } from '@nebular/theme';

import { Utils } from '../../@core/utils/utils';
import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { BaseComponent } from '../../@core/base/base.component';
import { FarmedBlock, GlobalInfo, PoolInfo, Notice } from '../../@core/data/ggpool-api-types';
import { SeeDetailComponent } from './see-detail/see-detail.component';

@Component({
  selector: 'ngx-promo-pot', // This can be anything or removed
  styleUrls: ['./promo-pot.component.scss'],
  templateUrl: './promo-pot.component.html',
})
export class PromoPotComponent extends BaseComponent implements OnInit {

  globalInfoSub;
  weeklyPot: any = {};
  timeToPayout: number;
  timerInterval = interval(1000);
  timerSub;
  globalInfo: any;
  displayPot: boolean = false;

  constructor(private apiService: GGPoolApiService, private dialogService: NbDialogService) {
    super();
  }

  ngOnInit() {
    this.globalInfoSub = this.apiService.getGlobalInfo()
      .subscribe((info: GlobalInfo) => {
        if (info.weekly_pot) {
          this.weeklyPot.potAmount = info.weekly_pot.pot_amount;
          this.timeToPayout = Utils.getFutureDateDeltaFromDay(info.weekly_pot.payout_day);
          this.globalInfo = info;
          this.displayPot = info.weekly_pot.pot_amount > 0;
        }
      });

      this.timerInterval.subscribe(val => {
        if (this.timeToPayout) {
          this.weeklyPot.timeToPayout = Utils.formatTotalSeconds(this.timeToPayout);
          this.timeToPayout -= 1000;
        }
      });

  }

  public showPopup(): void {
    let payoutDay = this.globalInfo.weekly_pot.payout_day;
    payoutDay = payoutDay.charAt(0).toUpperCase() + payoutDay.slice(1);
    this.dialogService.open(SeeDetailComponent,
      {
        hasScroll: true,
        context: {
          minimumSpace: this.globalInfo.weekly_pot.min_payout_tib + 'TiB',
          payoutDay: payoutDay,
          payoutAmount: this.globalInfo.weekly_pot.pot_amount,
        },
      });
  }
}
