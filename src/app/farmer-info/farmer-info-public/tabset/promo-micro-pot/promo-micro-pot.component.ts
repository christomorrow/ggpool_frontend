import { Component, OnInit, Input } from '@angular/core';

import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';
import { BaseComponent } from '../../../../@core/base/base.component';
import { GlobalInfo } from '../../../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-promo-micro-pot', // This can be anything or removed
  styleUrls: ['./promo-micro-pot.component.scss'],
  templateUrl: './promo-micro-pot.component.html',
})
export class PromoMicroPotComponent extends BaseComponent implements OnInit {

  globalInfoSub;
  weeklyPot: any = {};
  displayPot: boolean = false;
  qualified: boolean = false;
  @Input() estPlotSizeTiB = 0;

  constructor(private apiService: GGPoolApiService) {
    super();
  }

  ngOnInit() {
    this.globalInfoSub = this.apiService.getGlobalInfo()
      .subscribe((info: GlobalInfo) => {
        if (info.weekly_pot) {
          this.weeklyPot.farmerAmount = (info.weekly_pot.pot_amount / info.weekly_pot.num_farmers).toFixed(3);
          this.weeklyPot.minPayoutTib = info.weekly_pot.min_payout_tib;
          this.displayPot = info.weekly_pot.pot_amount > 0;
        }
      });
  }

}
