import { Component, OnInit, OnChanges, OnDestroy, Input } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';
import { ViewCell } from 'ng2-smart-table';

import { LayoutService } from '../../../../../@core/utils/layout.service';

import { Utils } from '../../../../../@core/utils/utils';
import { Partial } from '../../../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-harvester-partial-sparkline',
  styleUrls: ['./harvester-partial-sparkline.component.scss'],
  templateUrl: './harvester-partial-sparkline.component.html',
})
export class HarvesterPartialSparklineComponent implements OnInit, OnDestroy, OnChanges, ViewCell {
  private alive = true;

  @Input() value: string;
  @Input() rowData: any;

  echartsInstance: any;
  option: any;

  constructor(private themeService: NbThemeService,
              private layoutService: LayoutService) {

    this.layoutService.onSafeChangeLayoutSize()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(() => this.resizeChart());
  }

  ngOnChanges(): void {
    if (this.option) {
      this.option = { ...this.option };
    }
  }

  ngOnInit(): void {
    const partials: Partial[] = JSON.parse(this.value);
    const validPartials: Partial[] = [];
    const invalidPartials: Partial[] = [];
    const pendingPartials: Partial[] = [];
    partials.forEach((partial: Partial) => {
      if (partial.valid === 1) {
        validPartials.push(partial);
      } else if (partial.valid === 0) {
        pendingPartials.push(partial);
      } else if (partial.valid === -1) {
        invalidPartials.push(partial);
      }
    });
    const slottedData = Utils.createTimeBuckets(
      {
        'validPoints': validPartials,
        'pendingPoints': pendingPartials,
        'invalidPoints': invalidPartials,
      },
      'point',
      true,
    );

    this.themeService.getJsTheme()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(theme => {
        const eTheme: any = theme.variables.poolNetspace;

        this.loadPartialSparklineChart(theme, slottedData);
      });
  }

  loadPartialSparklineChart(eTheme, slottedPartials) {
    // Now grab the aggregate data of each time slot in the new order
    const validPoints: number[] = [];
    const pendingPoints: number[] = [];
    const invalidPoints: number[] = [];
    for (const value of slottedPartials.values()) {
      validPoints.push(value['validPoints']);
      pendingPoints.push(value['pendingPoints']);
      invalidPoints.push(value['invalidPoints']);
    }

    this.option = this.getChartOptions(eTheme, validPoints, pendingPoints, invalidPoints);
    this.option.xAxis.data = [...slottedPartials.keys()];
    this.option = { ...this.option };
  }

  getChartOptions(eTheme, validPoints, pendingPoints, invalidPoints) {
    return {
      renderer: 'svg',
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
        },
      },
      grid: {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
      },
      xAxis: {
        type: 'category',
        show: false,
      },
      yAxis: {
        type: 'value',
        show: false,
      },
      series: [
        {
          name: 'Valid',
          stack: 'total',
          type: 'bar',
          barWidth: '50%',
          color: ['#3398DB'],
          data: validPoints,
        },
        {
          name: 'Pending',
          stack: 'total',
          type: 'bar',
          barWidth: '50%',
          color: ['#fce181'],
          data: pendingPoints,
        },
        {
          name: 'Invalid',
          stack: 'total',
          type: 'bar',
          barWidth: '50%',
          data: invalidPoints,
        },
      ],
    };
  }

  onChartInit(echarts) {
    this.echartsInstance = echarts;
  }

  resizeChart() {
    if (this.echartsInstance) {
      // Fix recalculation chart size
      // TODO: investigate more deeply
      setTimeout(() => {
        this.echartsInstance.resize();
      }, 0);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
