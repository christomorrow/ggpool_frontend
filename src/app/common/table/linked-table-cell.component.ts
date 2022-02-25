import { Component, Input, OnInit } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';

@Component({
  selector: 'ngx-linked-table-cell',
  template: `
  <span *ngIf='link !== undefined'>
      <a href="{{link}}{{renderValue}}" target="_blank">{{renderValue}}</a>
  </span>
  <span *ngIf='route !== undefined'>
      <a [routerLink]="[route, renderValue]">{{renderValue}}</a>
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
      }
    `,
  ],
})
export class LinkedTableCellComponent implements ViewCell, OnInit {
  renderValue: string;
  link: string;
  route: string;
  @Input() value: string | number;
  @Input() rowData: any;
  ngOnInit() {
    this.renderValue = this.value.toString();
  }
}
