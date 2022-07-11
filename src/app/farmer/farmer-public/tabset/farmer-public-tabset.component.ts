import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NbThemeService, NbIconConfig, NbTabComponent, NbTabsetComponent } from '@nebular/theme';

import { Utils } from '../../../@core/utils/utils';
import { BaseComponent } from '../../../@core/base/base.component';
import { GGPoolApiService } from '../../../@core/service/ggpool-api.service';
import { FarmedBlock, FarmerInfo, GlobalInfo } from '../../../@core/data/ggpool-api-types';
import { TabHarvestersComponent } from './tab-harvesters/tab-harvesters.component';

@Component({
  selector: 'ngx-farmer-public-tabset',
  styleUrls: ['./farmer-public-tabset.component.scss'],
  templateUrl: './farmer-public-tabset.component.html',
})
export class FarmerPublicTabsetComponent extends BaseComponent implements OnInit {

  cardSummary: any = {
      earningUnit: 'day',
      dayEarningXch: 0,
      weekEarningXch: 0,
      monthEarningXch: 0,
      estPlotSize: {},
  };
  farmerInfoSub;
  globalInfoSub;
  estPlotSizeTiB = 0;
  tabInitialized = false;
  selectedTab = '';

  @ViewChild('harvester_tab')
  public harvesterTab: TabHarvestersComponent;

  @ViewChild('tabset') tabsetEl: NbTabsetComponent;
  @ViewChild('harvesterOverviewTab') harvesterOverviewTabEl: NbTabComponent;

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private router: Router,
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

            // TODO: Remove info.day_earning_xch.  Use rewards data instead.
            if (info.earnings.length !== 0) {
              this.cardSummary.dayEarningXch = info.earnings[info.earnings.length - 1].daily.toFixed(4);
              const weekEarnings = info.earnings.slice(-7);
              this.cardSummary.weekEarningXch = weekEarnings
                .map(item => item.daily)
                .reduce((prev, curr) => prev + curr, 0).toFixed(4);
              this.cardSummary.monthEarningXch = info.earnings
                .map(item => item.daily)
                .reduce((prev, curr) => prev + curr, 0).toFixed(4);
            }

            this.globalInfoSub = this.apiService.getGlobalInfo().subscribe((globalInfo: GlobalInfo) => {
                const coinPrice = globalInfo.coin_prices[globalInfo.coin_prices.length - 1].price;
                this.cardSummary.dayEarningUsd = (this.cardSummary.dayEarningXch * coinPrice).toFixed(2);
                this.cardSummary.weekEarningUsd = (this.cardSummary.weekEarningXch * coinPrice).toFixed(2);
                this.cardSummary.monthEarningUsd = (this.cardSummary.monthEarningXch * coinPrice).toFixed(2);
                this.updateEarning(this.cardSummary.earningUnit);
              });
          });
      });
  }

  updateEarning(earningUnit): void {
    const unitOptions = ['day', 'week', 'mth'];
    if (earningUnit == null) {
      const nextIndex = (unitOptions.indexOf(this.cardSummary.earningUnit) + 1) % unitOptions.length;
      this.cardSummary.earningUnit = unitOptions[nextIndex];
    }
    if (this.cardSummary.earningUnit === 'day') {
      this.cardSummary.earningXch = this.cardSummary.dayEarningXch;
      this.cardSummary.earningUsd = this.cardSummary.dayEarningUsd;
    } else if (this.cardSummary.earningUnit === 'week') {
      this.cardSummary.earningXch = this.cardSummary.weekEarningXch;
      this.cardSummary.earningUsd = this.cardSummary.weekEarningUsd;
    } else if (this.cardSummary.earningUnit === 'mth') {
      this.cardSummary.earningXch = this.cardSummary.monthEarningXch;
      this.cardSummary.earningUsd = this.cardSummary.monthEarningUsd;
    }
  }

  changeTab(event): void {
    this.selectedTab = event.tabTitle;
    // Remove harvester parameter to reset harvester tab back to overview component.
    // tabchanged always triggered on page load.
    if (!this.tabInitialized) {
      this.tabInitialized = true;
      return;
    }
    // Remove query params
    this.router.navigate([], {
      queryParams: {
        'harvester': null,
      },
      queryParamsHandling: 'merge',
    });
    if (event.tabTitle === 'Harvesters') {
      this.harvesterTab.loadHarvesterOverview();
    }
  }

  backToFarmerRoute(): void {
    // Resets farmer page to "Harvesters" tab and harvester overview.
    this.tabsetEl.selectTab(this.harvesterOverviewTabEl);
    // Remove query params
    this.router.navigate([], {
      queryParams: {
        'harvester': null,
      },
      queryParamsHandling: 'merge',
    });
    this.harvesterTab.loadHarvesterOverview();
  }

  isHarvesterDetailView(): boolean {
    return (this.selectedTab === 'Harvesters' && this.harvesterTab &&
            this.harvesterTab.currentView === 'detail');
  }

  getHarvesterDetailLabel(): string {
    return this.harvesterTab.detailedHarvester ? this.harvesterTab.detailedHarvester.getHarvesterLabel() : '';
  }

}
