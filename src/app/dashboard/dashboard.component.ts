import { Component, OnInit, ViewChild } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

import { Utils } from '../@core/utils/utils';
import { GGPoolApiService } from '../@core/service/ggpool-api.service';
import { BaseComponent } from '../@core/base/base.component';
import { FarmedBlock, GlobalInfo, PoolInfo, Notice } from '../@core/data/ggpool-api-types';
import { FarmerTableCellComponent } from '../common/table/farmer-table-cell.component';
import { BlockTableCellComponent } from '../common/table/block-table-cell.component';

@Component({
  selector: 'ngx-dashboard', // This can be anything or removed
  styleUrls: ['./dashboard.component.scss'],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent extends BaseComponent implements OnInit {

  cardSummary: any = {};

  recentlyFarmedTableSource: LocalDataSource = new LocalDataSource();
  globalInfoSub;
  poolInfoSub;
  recentlyFarmedSub;

  constructor(private apiService: GGPoolApiService) {
    super();
  }

  ngOnInit() {
    // If this API call succeeds, we will overwrite the above mock data.
    this.recentlyFarmedSub = this.apiService.getRecentlyFarmedTable()
      .subscribe((table: FarmedBlock[]) => {
        this.recentlyFarmedTableSource.load(table);
      });

    this.globalInfoSub = this.apiService.getGlobalInfo()
      .subscribe((info: GlobalInfo) => {
        this.cardSummary.globalNetspace = info.global_netspace;
      });

    this.poolInfoSub = this.apiService.getPoolInfo()
      .subscribe((info: PoolInfo) => {
        if (info.pool_netspaces) {
          const netspace = info.pool_netspaces[info.pool_netspaces.length - 1].size;
          const totalNetspace = Object.keys(netspace).reduce((sum, key) => sum + netspace[key], 0).toFixed(3);
          this.cardSummary.poolNetspace = Utils.formatTebibyte(parseFloat(totalNetspace));
        }

        this.cardSummary.farmersOnline = info.farmer_online;
        this.cardSummary.estTimeToWin = info.estimate_win_time;  // TODO: Change to minutes.
        this.cardSummary.blocksFarmed = info.block_farmed_day + ' (day)';
        this.cardSummary.xchFarmed = info.block_farmed_day * 2;  // Each block = 2 coins.
      });
  }

  recentlyFarmedTableSettings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    // 'filter' and 'sort' are column attributes defined in `ng2-smart-table`.
    columns: {
      block: {
        title: 'Block #',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: BlockTableCellComponent,
      },
      coin_hash: {
        title: 'Coin Hash',
        type: 'text',
        filter: false,
        sort: false,
      },
      farmer_id: {
        title: 'Farmer',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: FarmerTableCellComponent,
      },
      luck: {
        title: 'Luck',
        type: 'text',
        filter: false,
        sort: false,
      },
      elapsed: {
        title: 'Date',
        type: 'text',
        filter: false,
        sort: false,
      },
      amount: {
        title: 'Reward',
        type: 'text',
        filter: false,
        sort: false,
      },
    },
  };
}
