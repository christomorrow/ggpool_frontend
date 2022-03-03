import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LocalDataSource } from 'ng2-smart-table';

import { BaseComponent } from '../../../../@core/base/base.component';
import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';
import { FoundBlock } from '../../../../@core/data/ggpool-api-types';
import { LinkedTableCellComponent } from '../../../../common/table/linked-table-cell.component';

@Component({
  selector: 'ngx-farmer-public-found-blocks',
  styleUrls: ['./tab-found-blocks.component.scss'],
  templateUrl: './tab-found-blocks.component.html',
})
export class TabFoundBlocksComponent extends BaseComponent implements OnInit {

  source: LocalDataSource = new LocalDataSource();
  foundBlocksTableSub;

  constructor(private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute) {
    super();
  }

  ngOnInit() {
    const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
    const queryParams = { launcher_id: launcherId.replace(/^(0x)/, '') };
    this.foundBlocksTableSub = this.apiService.getFoundBlocksTable(queryParams)
      .subscribe((data: FoundBlock[]) => {
        this.source.load(data.reverse());
      });
  }

  settings = {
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
      date: {
        title: 'Date',
        type: 'text',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          return new Date(value).toLocaleString();
        },
      },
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
      hash: {
        title: 'Hash',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkedTableCellComponent,
        onComponentInitFunction(instance) {
          instance.link = 'https://www.chiaexplorer.com/blockchain/address/';
        },
      },
    },
  };
}
