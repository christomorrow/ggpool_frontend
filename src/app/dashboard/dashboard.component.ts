import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../@core/service/ggpool-api.service';
import { BaseComponent } from '../@core/base/base.component';
import { FarmedBlock, GlobalInfo, PoolInfo } from '../@core/data/ggpool-api-types';
import { TableAnchorCellComponent } from './table/table-anchor-cell.component';

@Component({
  selector: 'ngx-dashboard', // This can be anything or removed
  styleUrls: ['./dashboard.component.scss'],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent extends BaseComponent implements OnInit {

  cardSummary: any = {
    globalNetspace: '34.35 EIB',
    poolNetspace: '4.56 EiB',
    farmersOnline: '45,410',
    estTimeToWin: '141 seconds',
    blocksFarmed: '978.25',
    xchFarmed: '123',
  };

  recentlyFarmedTableSource: LocalDataSource = new LocalDataSource();
  globalInfoSub;
  poolInfoSub;
  recentlyFarmedSub;
  globalInfoSub2;

  constructor(private apiService: GGPoolApiService) {
    super();
  }

  ngOnInit() {
    const mockData: FarmedBlock[] = [
      {
        'block': '123',
        'coin_hash': 'hash',
        'farmer_id': 'farmer_id',
        'luck': 'you have absolutely no luck!',
        'date': new Date(),
        'amount': 123,
      },
    ];
    this.recentlyFarmedTableSource.load(mockData);

    // If this API call succeeds, we will overwrite the above mock data.
    this.recentlyFarmedSub = this.apiService.getRecentlyFarmedTable()
      .subscribe((table: FarmedBlock[]) => {
        this.recentlyFarmedTableSource.load(table);
      });

    this.globalInfoSub = this.apiService.getGlobalInfo()
      .subscribe((info: GlobalInfo) => {
        this.cardSummary.globalNetspace = info.global_netspace;
      });

    this.globalInfoSub2 = this.apiService.getGlobalInfo()
      .subscribe((info: GlobalInfo) => {
        this.cardSummary.globalNetspace = info.global_netspace;
      });

    this.poolInfoSub = this.apiService.getPoolInfo()
      .subscribe((info: PoolInfo) => {
        this.cardSummary.poolNetspace = info.pool_netspace;
        this.cardSummary.farmersOnline = info.farmer_online;
        this.cardSummary.estTimeToWin = info.estimate_win_time + ' seconds';  // TODO: Change to minutes.
        this.cardSummary.blocksFarmed = info.block_farmed_day + ' (day)';
        this.cardSummary.xchFarmed = info.block_farmed_day * 2;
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
        type: 'text',
        filter: false,
        sort: false,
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
        renderComponent: TableAnchorCellComponent,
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
