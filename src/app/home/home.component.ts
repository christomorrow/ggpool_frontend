import { Component, OnInit, ViewChild } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

import { Utils } from '../@core/utils/utils';
import { GGPoolApiService } from '../@core/service/ggpool-api.service';
import { BaseComponent } from '../@core/base/base.component';
import { FarmedBlock, GlobalInfo, PoolInfo } from '../@core/data/ggpool-api-types';
import { LinkedTableCellComponent } from '../common/table/linked-table-cell.component';

@Component({
  selector: 'ngx-home', // This can be anything or removed
  styleUrls: ['./home.component.scss'],
  templateUrl: './home.component.html',
})
export class HomeComponent extends BaseComponent implements OnInit {

  cardSummary: any = {
    estTimeToWin: {},
    poolNetspace: {},
    globalNetspace: {},
  };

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
        const globalNetspaces = info.global_netspace.split(' ');
        this.cardSummary.globalNetspace.value = globalNetspaces[0];
        this.cardSummary.globalNetspace.unit = globalNetspaces[1];
      });

    this.poolInfoSub = this.apiService.getPoolInfo()
      .subscribe((info: PoolInfo) => {
        if (info.pool_netspaces) {
          const netspace = info.pool_netspaces[info.pool_netspaces.length - 1].size;
          const totalNetspace = Object.keys(netspace).reduce((sum, key) => sum + netspace[key], 0).toFixed(3);
          const formatedNetspaces = Utils.formatTebibyte(parseFloat(totalNetspace));
          this.cardSummary.poolNetspace.value = formatedNetspaces[0];
          this.cardSummary.poolNetspace.unit = formatedNetspaces[1];
        }

        this.cardSummary.farmersOnline = info.farmer_online;

        const timeToWins = info.estimate_win_time.split(' ');
        this.cardSummary.estTimeToWin.value = timeToWins[0];
        this.cardSummary.estTimeToWin.unit = timeToWins[1];

        this.cardSummary.luckWeek = info.luck_week;
        this.cardSummary.luckMonth = info.luck_month;

        const dateNow = new Date();
        this.cardSummary.blocksFarmed = info.farmed_blocks.filter(
            (block) => Utils.numDaysBetween(dateNow, new Date(block.date)) <= 7).length;
        this.cardSummary.xchFarmed = this.cardSummary.blocksFarmed * 1.75;  // Each block = 2 coins.
      });
  }

  recentlyFarmedTableSettings = {
    hideSubHeader: true,
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    // 'filter' and 'sort' are column attributes defined in `ng2-smart-table`.
    columns: {
      block: {
        title: 'Block',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkedTableCellComponent,
        onComponentInitFunction(instance) {
          instance.link = 'https://www.chiaexplorer.com/blockchain/block/height/';
        },
      },
      coin_hash: {
        title: 'Coin Hash',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkedTableCellComponent,
        onComponentInitFunction(instance) {
          instance.link = 'https://www.chiaexplorer.com/blockchain/address/';
        },
      },
      farmer_id: {
        title: 'Farmer',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkedTableCellComponent,
        onComponentInitFunction(instance) {
          instance.route = '/farmer';
        },
        valuePrepareFunction: (value, row) => {
          return [value, row.alias];
        },
      },
      date: {
        title: 'Date',
        type: 'text',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          const currentDate: Date = new Date();
          const lastSeenDate: Date = new Date(value);
          const msDiff: number = currentDate.getTime() - lastSeenDate.getTime();
          const secDiff: number = Math.floor(msDiff / 1000);
          const minDiff: number = secDiff / 60;
          const hourDiff: number = minDiff / 60;
          const dayDiff: number = hourDiff / 24;
          if (dayDiff >= 1) {
            return `${Math.floor(dayDiff)} day ago`;
          } else if (hourDiff >= 1) {
            return `${Math.floor(hourDiff)} hours ago`;
          } else if (minDiff >= 1) {
            return `${Math.floor(minDiff)} minutes ago`;
          } else if (secDiff >= 1) {
            return `${Math.floor(secDiff)} seconds ago`;
          }
          return `1 seconds ago`;
        },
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
