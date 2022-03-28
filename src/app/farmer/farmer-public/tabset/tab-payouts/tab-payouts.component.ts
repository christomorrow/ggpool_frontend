import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LocalDataSource } from 'ng2-smart-table';

import { BaseComponent } from '../../../../@core/base/base.component';
import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';
import { Payout } from '../../../../@core/data/ggpool-api-types';
import { LinkedTableCellComponent } from '../../../../common/table/linked-table-cell.component';
import { GGPoolAccountService } from '../../../../@core/service/ggpool-account.service';
import { saveAs } from 'file-saver';

@Component({
  selector: 'ngx-farmer-public-payouts',
  styleUrls: ['./tab-payouts.component.scss'],
  templateUrl: './tab-payouts.component.html',
})
export class TabPayoutsComponent extends BaseComponent implements OnInit {

  source: LocalDataSource = new LocalDataSource();
  payoutTableSub;
  launcherId;

  constructor(private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute,
              public account: GGPoolAccountService) {
    super();
  }

  ngOnInit() {
    this.launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
    const queryParams = { launcher_id: this.launcherId };
    this.payoutTableSub = this.apiService.getPayoutsTable(queryParams)
      .subscribe((data: Payout[]) => {
        data.sort(function(a, b) {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });
        this.source.load(data);
      });
  }

  downloadPayoutCSV() {
    this.apiService.downloadPayoutCSV()
      .subscribe(blob => {
        const csvBlob = new Blob([blob], {type: 'text/csv'});
        const filename = 'payout_' + new Date().toJSON() + '.csv';
        saveAs(csvBlob, filename);
      }, async (error) => {
        let message = await error.error.text();
        if (message === '') {
          message = 'Failed to download payout CSV.';
        }
        this.apiService.showToast(message, 'warning');
      });
  }

  isAuthenticatedAndShowingMyFarm() {
    return this.account.isAuthenticated() && this.account.accountInfo.launcher_id === this.launcherId;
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
      amount: {
        title: 'Amount',
        type: 'html',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          if (row.label) {
            return row.label + '<br/>' + value;
          }
          return value;
        },
      },
      coin_id: {
        title: 'Coin ID',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkedTableCellComponent,
        onComponentInitFunction(instance) {
          instance.link = 'https://www.chiaexplorer.com/blockchain/address/';
        },
      },
      status: {
        title: 'Status',
        type: 'text',
        filter: false,
        sort: false,
      },
      // TODO: We need to preprocess this duration field. There might be other tables
      // and other columns that we need to do this before. Refer to other tables that
      // are defining valuePrepareFunctio() for examples.
      duration: {
        title: 'Duration',
        type: 'text',
        filter: false,
        sort: false,
      },
    },
  };
}
