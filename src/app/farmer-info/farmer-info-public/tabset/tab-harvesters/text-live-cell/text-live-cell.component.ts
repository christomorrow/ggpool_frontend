/**
A string value cell for ng2-smart-table that refresh on data change.
This allow us to not use table source.load(...) which remove/add element and causing flickering.
*/
import { ViewCell } from 'ng2-smart-table';
import { Component, OnInit, OnChanges, Input, ChangeDetectorRef } from '@angular/core';

import { BaseComponent } from '../../../../../@core/base/base.component';


@Component({
  selector: 'ngx-text-live-cell',
  template: `
    <div *ngIf='tooltipContent !== undefined'>
        <span [nbTooltip]="tooltipContent">{{ renderValue }}</span>
    </div>
    <div *ngIf='tooltipContent === undefined'>
        {{ renderValue }}
    </div>
  `,
})
export class TextLiveCellComponent extends BaseComponent implements ViewCell, OnInit {

  @Input() value: string;
  @Input() rowData: any;

  renderValue: any;
  valuePrepareFunction: any;
  dataKey: string;
  echartsInstance: any;
  apiServiceSub;
  dataLoaded = false;
  tooltipContent: string;
  showTooltip: boolean = false;

  constructor(private changeDetector: ChangeDetectorRef) {
    super();
  }

  onChartInit(echarts) {
    this.echartsInstance = echarts;
  }

  ngOnInit(): void {
    this.apiServiceSub = this.rowData.api_service_observer
      .subscribe((dataList) => {
        for (const data of dataList.values()) {
          if (data.harvester_id === this.rowData.harvester_id) {
            if (this.valuePrepareFunction) {
              this.renderValue = this.valuePrepareFunction(data[this.dataKey]);
            } else {
              this.renderValue = data[this.dataKey];
            }
            if (this.showTooltip && data.tooltip_content) {
              this.tooltipContent = data.tooltip_content;
            }
            this.changeDetector.markForCheck();
          }
        }
      });
  }

}
