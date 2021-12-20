import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';

import { BaseComponent } from '../../../@core/base/base.component';
import { GGPoolApiService } from '../../../@core/service/ggpool-api.service';
import { FarmedBlock, FarmerInfo } from '../../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public-tabset',
  styleUrls: ['./farmer-info-public-tabset.component.scss'],
  templateUrl: './farmer-info-public-tabset.component.html',
})
export class FarmerInfoPublicTabsetComponent extends BaseComponent implements OnInit {

  cardSummary: any = {
    estPlotSize: '1.401 PiB',
    unpaidXch: 0.012345,
    totalPaidXch: 123.456,
    pplnsPoints: 99999,
    blocksFound: 12,
    roundShare: '0.00028%',
  };
  farmerInfoSub;

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute) {
    super();
  }

  ngOnInit(): void {
    this.themeService.getJsTheme()
      .subscribe(theme => {
        const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
        const queryParams = { launcher_id: launcherId };

        this.farmerInfoSub = this.apiService.getFarmerInfo(queryParams)
          .subscribe((info: FarmerInfo) => {
            this.cardSummary.estPlotSize = info.plot_size;
            this.cardSummary.unpaidXch = info.xch;
            this.cardSummary.totalPaidXch = info.total_paid_xch;
            this.cardSummary.pplnsPoints = info.points;
            this.cardSummary.blocksFound = info.num_found_block;
            this.cardSummary.roundShare = info.share_percent;  // Each block = 2 coins.
          });
      });
  }
}
