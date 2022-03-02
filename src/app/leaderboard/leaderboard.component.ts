import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

import { Utils } from '../@core/utils/utils';
import { BaseComponent } from '../@core/base/base.component';
import { GGPoolApiService } from '../@core/service/ggpool-api.service';
import { Leader } from '../@core/data/ggpool-api-types';
import { LinkedTableCellComponent } from '../common/table/linked-table-cell.component';

@Component({
  selector: 'ngx-leaderboard',  // This can be anything or removed
  styleUrls: ['./leaderboard.component.scss'],
  templateUrl: './leaderboard.component.html',
})
export class LeaderboardComponent extends BaseComponent implements OnInit {

  leaderboardTableSource: LocalDataSource = new LocalDataSource();
  leaderboardTableSub;

  constructor(private apiService: GGPoolApiService) {
    super();
  }

  ngOnInit() {
    this.leaderboardTableSub = this.apiService.getLeaderboardTable()
      .subscribe((table: Leader[]) => {
        this.leaderboardTableSource.load(table);
      });
  }

  leaderboardTableSettings = {
    hideSubHeader: true,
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
      size: {
        title: 'Plot Size',
        type: 'html',
        filter: false,
        sort: false,
        valuePrepareFunction: (value) => {
          const spaces = Utils.formatTebibyte(value, 2);
          return `<span>${spaces[0]} <small>${spaces[1]}</small></span>`;
        },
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
        valuePrepareFunction: (value, row, cell) => {
          return new Date(value).toLocaleDateString();
        },
      },
    },
  };
}
