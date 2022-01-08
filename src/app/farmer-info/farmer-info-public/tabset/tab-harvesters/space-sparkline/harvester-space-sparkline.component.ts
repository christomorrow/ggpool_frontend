import { Component, OnInit, OnChanges, OnDestroy, Input } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';

import { Utils } from '../../../../../@core/utils/utils';
import { PlotSize, Harvester } from '../../../../../@core/data/ggpool-api-types';
import { BaseComponent } from '../../../../../@core/base/base.component';

@Component({
  selector: 'ngx-harvester-space-sparkline',
  styleUrls: ['./harvester-space-sparkline.component.scss'],
  templateUrl: './harvester-space-sparkline.component.html',
})
export class HarvesterSpaceSparklineComponent extends BaseComponent implements OnInit, OnChanges {

  @Input() value: string;
  @Input() rowData: any;

  echartsInstance: any;
  option: any;
  harvesterChartSub;
  dataLoaded = false;

  constructor(private themeService: NbThemeService) {
    super();
  }

  onChartInit(echarts) {
    this.echartsInstance = echarts;
  }

  ngOnChanges(): void {
    if (this.option) {
      this.option = { ...this.option };
    }
  }

  ngOnInit(): void {
    this.harvesterChartSub = this.rowData.api_service_observer
      .subscribe((harvesters: Harvester[]) => {
        // Selects the correct harvester row data for this chart.
        for (const harvester of harvesters.values()) {
          if (harvester.harvester_id === this.rowData.harvester_id) {
            this.loadSpaceSparklineChart(harvester.plot_sizes);
            if (this.dataLoaded) {
              this.echartsInstance.setOption(this.option);
            }
            this.dataLoaded = true;
          }
        }
      });
  }

  loadSpaceSparklineChart(plotSizes) {
    // Now grab the aggregate data of each time slot in the new order
    const slottedPlotSizes = Utils.createTimeBuckets({'size': plotSizes}, 'size', false);
    const space: number[] = [];
    for (const value of slottedPlotSizes.values()) {
      space.push(value['size']);
    }

    this.option = this.getChartOptions(space);
    this.option.xAxis.data = [...slottedPlotSizes.keys()].map(function(element) {
      return element.replace(/^\d+:/g, '');
    });
    this.option =  { ...this.option };
  }

  getChartOptions(data) {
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
}
