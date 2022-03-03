import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ViewCell } from 'ng2-smart-table';

import { AccountInfo } from '../../../../../../@core/data/ggpool-api-account-types';
import { GGPoolApiService } from '../../../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-linked-table-cell',
  template: `
    <div *ngIf='enable === true'>
        <a class="{{ styleClass }}" [routerLink]="" (click)="onClicked()">{{ name || value }}</a>
    </div>
  `,
  styles: [
    `
    :host a {
      cursor:pointer;
      display: block;
      text-overflow: ellipsis;
      overflow: hidden;
      white-space: nowrap;
      color: #8f479e;
      font-size: 16px;
      font-weight: 500;
    }
    :host a:hover {
      color: #ae68bd;
    }
    .offline {
      filter: grayscale(75%);
    }
    `,
  ],
})
export class HarvesterIdCellComponent implements ViewCell, OnInit {
  link: string;
  enable: boolean;
  name: string;
  accountInfoSub;
  styleClass: string = '';
  @Input() value: string | number;
  @Input() rowData: any;

  @Output() harvester = new EventEmitter<any>();

  constructor(
    private _route: ActivatedRoute,
    private _router: Router,
    private apiService: GGPoolApiService,
  ) {}

  ngOnInit() {
    this.accountInfoSub = this.apiService.getAccountInfo()
      .subscribe((accountInfo: AccountInfo) => {
        if (accountInfo) {
          for (const harvester of accountInfo.harvesters.values()) {
            if (harvester.id === this.rowData.harvester_id) {
              this.name = harvester.setting.alias;
            }
          }
        }
      });
  }

  onClicked(event) {
    this.addHarvesterRouteParameter();
    this.harvester.emit(this.rowData);
  }

  addHarvesterRouteParameter() {
    // Changes the route without moving from the current view or triggering a navigation event.
    this._router.navigate([], {
     relativeTo: this._route,
     queryParams: {
       harvester: this.rowData.harvester_id.substr(0, 8),
     },
     queryParamsHandling: 'merge', // Preserve the existing query params in the route.
   });
  }
}
