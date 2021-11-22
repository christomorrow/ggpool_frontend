import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';
import { FoundBlock } from '../../../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public-found-blocks',
  styleUrls: ['./tab-found-blocks.component.scss'],
  templateUrl: './tab-found-blocks.component.html',
})
export class TabFoundBlocksComponent implements OnInit {

  source: LocalDataSource = new LocalDataSource();

  constructor(private apiService: GGPoolApiService) {}

  ngOnInit() {
    this.apiService.getFoundBlocksTable()
      .subscribe((data: FoundBlock[]) => {
        this.source.load(data);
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
      date: {
        title: 'Date',
        type: 'text',
        filter: false,
        sort: false,
      },
      block: {
        title: 'Block #',
        type: 'text',
        filter: false,
        sort: false,
      },
      hash: {
        title: 'Hash',
        type: 'text',
        filter: false,
        sort: false,
      },
    },
  };
}
