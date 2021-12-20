import { Component, OnInit, OnChanges, OnDestroy, Input } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';
import { ViewCell } from 'ng2-smart-table';

import { LayoutService } from '../../../../../@core/utils/layout.service';

import { PlotSize } from '../../../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-harvester-space-sparkline',
  styleUrls: ['./harvester-space-sparkline.component.scss'],
  templateUrl: './harvester-space-sparkline.component.html',
})
export class HarvesterSpaceSparklineComponent implements OnInit, OnDestroy, OnChanges, ViewCell {
  private alive = true;

  @Input() value: string;
  @Input() rowData: any;

  chartSeries: number[] = [];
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
    const plotSizes: PlotSize[] = JSON.parse(this.value);

    for (let i = 0; i < plotSizes.length; i++) {
      this.chartSeries.push(plotSizes[i].average);
    }

    this.themeService.getJsTheme()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(theme => {
        const eTheme: any = theme.variables.poolNetspace;
        const xAxisTimeSlot: string[] = [];

        // Generate X-axis 10-minute time slots
        for (let hour: number = 0; hour < 24; hour++) {
          for (let min: number = 0; min < 60; min += 10) {
            const hourStr: string = hour.toString().padStart(2, '0');
            const minStr: string = min.toString().padStart(2, '0');
            const timeStr: string = `${hourStr}:${minStr}`;

            xAxisTimeSlot.push(timeStr);
          }
        }

        this.option = this.getChartOptions(eTheme, this.chartSeries);
        this.option.xAxis.data = xAxisTimeSlot;
        this.option = { ...this.option };
      });
  }

  getChartOptions(eTheme, data) {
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
          name: 'TiB',
          type: 'bar',
          barWidth: '30%',
          color: ['#3398DB'],
          data: data,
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
