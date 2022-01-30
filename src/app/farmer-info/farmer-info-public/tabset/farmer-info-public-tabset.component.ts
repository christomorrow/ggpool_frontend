import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';

import { Utils } from '../../../@core/utils/utils';
import { BaseComponent } from '../../../@core/base/base.component';
import { GGPoolApiService } from '../../../@core/service/ggpool-api.service';
import { FarmedBlock, FarmerInfo, GlobalInfo } from '../../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public-tabset',
  styleUrls: ['./farmer-info-public-tabset.component.scss'],
  templateUrl: './farmer-info-public-tabset.component.html',
})
export class FarmerInfoPublicTabsetComponent extends BaseComponent implements OnInit {

  cardSummary: any = {
      dayEarningXch: 0,
      estPlotSize: {},
  };
  farmerInfoSub;
  globalInfoSub;
  estPlotSizeTiB = 0;

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute) {
    super();
  }

  ngOnInit(): void {
    this.themeService.getJsTheme()
      .subscribe(theme => {
        const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
        const queryParams = { launcher_id: launcherId.replace(/^(0x)/, '') };

        this.farmerInfoSub = this.apiService.getFarmerInfo(queryParams)
          .subscribe((info: FarmerInfo) => {
            this.cardSummary.launcherId = info.launcher_id;

            this.estPlotSizeTiB = info.plot_size;
            const estPlotSizes = Utils.formatTebibyte(info.plot_size, 3);
            this.cardSummary.estPlotSize.value = estPlotSizes[0];
            this.cardSummary.estPlotSize.unit = estPlotSizes[1];

            this.cardSummary.unpaidXch = info.xch > 0 ? info.xch.toFixed(4) : 0;
            this.cardSummary.totalPaidXch = info.total_paid_xch.toFixed(4);
            this.cardSummary.pplnsPoints = info.points;
            this.cardSummary.blocksFound = info.num_found_block;
            this.cardSummary.roundShare = info.share_percent + '%';  // Each block = 2 coins.
            this.cardSummary.dayEarningXch = info.day_earning_xch.toFixed(4);

            this.globalInfoSub = this.apiService.getGlobalInfo().subscribe((globalInfo: GlobalInfo) => {
                const coinPrice = globalInfo.coin_prices[globalInfo.coin_prices.length - 1].price;
                this.cardSummary.dayEarningUsd = (this.cardSummary.dayEarningXch * coinPrice).toFixed(2);
              });
          });
      });
  }
}
