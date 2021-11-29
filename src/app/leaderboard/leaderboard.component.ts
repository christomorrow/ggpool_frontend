import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../@core/service/ggpool-api.service';
import { Leader } from '../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-leaderboard',  // This can be anything or removed
  styleUrls: ['./leaderboard.component.scss'],
  templateUrl: './leaderboard.component.html',
})
export class LeaderboardComponent implements OnInit {

  leaderboardTableSource: LocalDataSource = new LocalDataSource();

  constructor(private apiService: GGPoolApiService) {}

  ngOnInit() {
    this.apiService.getLeaderboardTable()
      .subscribe((table: Leader[]) => {
        this.leaderboardTableSource.load(table);
      });
  }

  leaderboardTableSettings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    pager : {
      display: false,
    },
    // 'filter' and 'sort' are column attributes defined in `ng2-smart-table`.
    columns: {
      rank: {
        title: 'Rank',
        type: 'text',
        filter: false,
        sort: false,
      },
      launcher_id: {
        title: 'Farmer',
        type: 'text',
        filter: false,
        sort: false,
      },
      size: {
        title: 'Plot Size',
        type: 'text',
        filter: false,
        sort: false,
      },
      points: {
        title: 'Points',
        type: 'text',
        filter: false,
        sort: false,
      },
      joined: {
        title: 'Joined',
        type: 'text',
        filter: false,
        sort: false,
      },
    },
  };
}
