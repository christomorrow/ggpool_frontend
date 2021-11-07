import { Component, OnInit } from '@angular/core';
import {LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { RecentlyFarmedItem } from '../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-dashboard', // This can be anything or removed
  styleUrls: ['./dashboard.component.scss'],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {

  recentlyFarmedTableSource: LocalDataSource = new LocalDataSource();

  constructor(private apiService: GGPoolApiService) {}

  ngOnInit() {
    this.apiService.getRecentlyFarmed()
      .subscribe((table: RecentlyFarmedItem[]) => {
        this.recentlyFarmedTableSource.load(table);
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
        type: 'number',
        filter: false,
        sort: false,
      },
      coin_hash: {
        title: 'Coin Hash',
        type: 'string',
        filter: false,
        sort: false,
      },
      farmer_id: {
        title: 'Farmer',
        type: 'string',
        filter: false,
        sort: false,
      },
      luck: {
        title: 'Luck',
        type: 'number',
        filter: false,
        sort: false,
      },
      elapsed: {
        title: 'Date',
        type: 'string',
        filter: false,
        sort: false,
      },
      amount: {
        title: 'Reward',
        type: 'string',
        filter: false,
        sort: false,
      },
    },
  };
}
