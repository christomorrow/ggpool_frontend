import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { map } from 'rxjs/operators';

import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';
import { FarmerInfo, BlockReward } from '../../../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public-rewards',
  styleUrls: ['./tab-rewards.component.scss'],
  templateUrl: './tab-rewards.component.html',
})
export class TabRewardsComponent implements OnInit {

  source: LocalDataSource = new LocalDataSource();
  fee_percent: number;

  constructor(private apiService: GGPoolApiService) {
    this.apiService.getFarmerInfo()
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.discount),
      )
      .subscribe((discount: number) => {
        this.fee_percent = 1 - discount;
      });
  }

  ngOnInit() {
    this.apiService.getRewardsTable()
      .subscribe((blockRewards: BlockReward[]) => {
        blockRewards.forEach((reward: BlockReward) => {
          reward['fee_percent'] = `${this.fee_percent}%`;
        });
        this.source.load(blockRewards);
      });
  }

  settings = {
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
      date: {
        title: 'Date',
        type: 'text',
        filter: false,
        sort: false,
      },
      reward: {
        title: 'Reward (XCH)',
        type: 'text',
        filter: false,
        sort: false,
      },
      share: {
        title: 'Block Reward %',
        type: 'text',
        filter: false,
        sort: false,
      },
      fee: {
        title: 'Fees (XCH)',
        type: 'text',
        filter: false,
        sort: false,
      },
      fee_percent: {
        title: 'Fee %',
        type: 'text',
        filter: false,
        sort: false,
      },
    },
  };
}
