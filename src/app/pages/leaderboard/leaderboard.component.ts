import { Component } from '@angular/core';

import { LocalDataSource } from 'ng2-smart-table';

import { SmartTableData } from '../../@core/data/smart-table';

@Component({
  selector: 'ngx-leaderboard',  // This can be anything or removed
  styleUrls: ['./leaderboard.component.scss'],
  templateUrl: './leaderboard.component.html',
})
export class LeaderboardComponent {

  source: LocalDataSource = new LocalDataSource();

  constructor(private service: SmartTableData) {
    const data = this.service.getData();
    this.source.load(data);
  }

  settings = {
    actions: {
        add: false,
        edit: false,
        delete: false,
    },
    // 'filter' and 'sort' and column attributes defined in `ng2-smart-table`.
    columns: {
      rank: {
        title: 'Rank',
        type: 'number',
        filter: false,
        sort: false,
      },
      farmer: {
        title: 'Farmer',
        type: 'string',
        filter: false,
        sort: false,
      },
      plotSize: {
        title: 'Plot Size',
        type: 'string',
        filter: false,
        sort: false,
      },
      difficulty: {
        title: 'Difficulty',
        type: 'number',
        filter: false,
        sort: false,
      },
      points: {
        title: 'Points',
        type: 'number',
        filter: false,
        sort: false,
      },
      joined: {
        title: 'Joined',
        type: 'string',
        filter: false,
        sort: false,
      },
    },
  };
}
