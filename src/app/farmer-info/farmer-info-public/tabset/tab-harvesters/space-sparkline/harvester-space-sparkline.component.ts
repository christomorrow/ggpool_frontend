import { Component, OnInit, OnChanges, OnDestroy, Input } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';
import { ViewCell } from 'ng2-smart-table';

import { LayoutService } from '../../../../../@core/utils/layout.service';

import { Utils } from '../../../../../@core/utils/utils';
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
    const chartSeries = Utils.createTimeBuckets({'size': plotSizes}, 'size', false);

    this.themeService.getJsTheme()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(theme => {
        const eTheme: any = theme.variables.poolNetspace;

        this.loadSpaceSparklineChart(theme, chartSeries);
      });
  }

  loadSpaceSparklineChart(eTheme, slottedPlotSizes) {
    // Now grab the aggregate data of each time slot in the new order
    const space: number[] = [];
    for (const value of slottedPlotSizes.values()) {
      space.push(value['size']);
    }

    this.option = this.getChartOptions(eTheme, space);
    this.option.xAxis.data = [...slottedPlotSizes.keys()];
    this.option = { ...this.option };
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
          barWidth: '50%',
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
