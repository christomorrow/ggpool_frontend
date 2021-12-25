import { Component, Input, OnInit } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';

@Component({
  template: `
    <a href="https://www.chiaexplorer.com/blockchain/block/height/{{renderValue}}" target="_blank">
    {{renderValue}}</a>
  `,
})
export class BlockTableCellComponent implements ViewCell, OnInit {
  renderValue: string;
  @Input() value: string | number;
  @Input() rowData: any;
  ngOnInit() {
    this.renderValue = this.value.toString();
  }
}
