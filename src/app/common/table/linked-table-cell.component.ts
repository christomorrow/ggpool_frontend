import { Component, Input, OnInit } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';

@Component({
  selector: 'ngx-linked-table-cell',
  template: `
  <span *ngIf='link !== undefined'>
      <a href="{{link}}{{renderValue}}" target="_blank">{{alias || renderValue}}</a>
  </span>
  <span *ngIf='route !== undefined'>
      <a [routerLink]="[route, renderValue]">{{alias || renderValue}}</a>
  </span>
  `,
  styles: [
    `
      a:link, a:visited {
        display: block;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
        text-decoration: none;
        color: #56b6c2;
      }
    `,
  ],
})
export class LinkedTableCellComponent implements ViewCell, OnInit {
  renderValue: string;
  link: string;
  alias: string;
  route: string;
  @Input() value: string | number;
  @Input() rowData: any;
  ngOnInit() {
    if (Array.isArray(this.value)) {
      this.renderValue = this.value[0].toString();
      this.alias = this.value[1];
    } else {
      this.renderValue = this.value.toString();
    }
  }
}
