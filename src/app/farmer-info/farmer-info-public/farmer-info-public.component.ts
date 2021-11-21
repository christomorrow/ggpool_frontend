import { Component, OnInit } from '@angular/core';
import {LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { FarmedBlock } from '../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public', // This can be anything or removed
  styleUrls: ['./farmer-info-public.component.scss'],
  templateUrl: './farmer-info-public.component.html',
})
export class FarmerInfoPublicComponent implements OnInit {

  recentlyFarmedTableSource: LocalDataSource = new LocalDataSource();

  constructor(private apiService: GGPoolApiService) {}

  ngOnInit() {
    this.apiService.getRecentlyFarmedTable()
      .subscribe((table: FarmedBlock[]) => {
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
