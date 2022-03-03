/**
A string value cell for ng2-smart-table that refresh on data change.
This allow us to not use table source.load(...) which remove/add element and causing flickering.
*/
import { ViewCell } from 'ng2-smart-table';
import { Component, OnInit, OnChanges, Input, ChangeDetectorRef } from '@angular/core';

import { BaseComponent } from '../../../../../../@core/base/base.component';


@Component({
  selector: 'ngx-text-live-cell',
  template: `
    <div *ngIf='tooltipContent !== undefined'>
        <span [nbTooltip]="tooltipContent" class="{{ styleClass }}">{{ renderValue }} <small>{{ renderUnit }}</small></span>
    </div>
    <div *ngIf='tooltipContent === undefined'>
        <span class="{{ styleClass }}">{{ renderValue }} <small>{{ renderUnit }}</small></span>
    </div>
  `,
  styles: [
    `
    .alert {
      color: #f16775;
      padding: 0;
    }
    .unhealthy {
      opacity: .75;
      filter: hue-rotate(311deg);
    }
    .offline {
      opacity: .75;
      filter: grayscale(100%);
    }
    `,
  ],
})
export class TextLiveCellComponent extends BaseComponent implements ViewCell, OnInit {

  @Input() value: string;
  @Input() rowData: any;

  renderValue: any;
  renderUnit: string;
  valuePrepareFunction: any;
  dataKey: string;
  echartsInstance: any;
  apiServiceSub;
  dataLoaded = false;
  tooltipContent: string;
  showTooltip: boolean = false;
  styleClass: string;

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
              this.valuePrepareFunction(data[this.dataKey], this.rowData);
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
