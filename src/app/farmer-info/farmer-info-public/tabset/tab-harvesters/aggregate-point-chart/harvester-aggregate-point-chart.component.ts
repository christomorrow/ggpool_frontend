import { Component, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { takeWhile } from 'rxjs/operators';

import { BaseComponent } from '../../../../../@core/base/base.component';
import { GGPoolApiService } from '../../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-harvester-aggregate-point-chart',
  styleUrls: ['./harvester-aggregate-point-chart.component.scss'],
  templateUrl: './harvester-aggregate-point-chart.component.html',
})
export class HarvesterAggregatePointChartComponent extends BaseComponent implements OnInit, OnChanges {

  source: LocalDataSource = new LocalDataSource();
  echartsInstance: any;
  option: any;
  chartLegend: { iconColor: string; title: string }[];
  aggregatePointsChartSub;

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute) {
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
    this.themeService.getJsTheme()
      .subscribe(theme => {
        const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
        const queryParams = { launcher_id: launcherId };
        const eTheme: any = theme.variables.poolNetspace;

        this.aggregatePointsChartSub = this.apiService.getAggregatePointsChart(queryParams)
         .subscribe((aggregatePointsByTimeSlot) => {
            this.loadAggregatePointsChart(eTheme, aggregatePointsByTimeSlot);
          });
      });
  }

  /*
   * TODO: Determine if we need to pass in the `theme` to both load functions. I believe we do
   * eventually need it if we want to cleanly incorpporate Nebular's theming mechanism.
   */

  loadAggregatePointsChart(eTheme, aggregatePointsByTimeSlot) {
    const currentDate: Date = new Date();
    const currentHour: number = currentDate.getHours();
    const currentMin: number = currentDate.getMinutes();

    // This will be used to rearrange the x and y data based on the current time.
    // We want to show a 24-hour window where the start/end times are now.
    const slicePoint: number = currentHour * 6 + Math.ceil(currentMin / 10);

    // It is important to sort the keys because attributes of an object are not
    // ordered the same way it is created or inserted. Looping through attributes
    // of an Object is non-deterministic. Here, we want the timeslots to be sorted.
    let xAxisTimeSlot: string[] = Object.keys(aggregatePointsByTimeSlot).sort();

    // Now that the time slot keys are sorted, we need to reorder it based on
    // the current time.
    const xAxisStartSlice: string[] = xAxisTimeSlot.slice(slicePoint);
    const xAxisEndSlice: string[] = xAxisTimeSlot.slice(0, slicePoint);

    xAxisTimeSlot = xAxisStartSlice.concat(xAxisEndSlice);

    // Now grab the aggregate data of each time in the same order as the reordered time slots.
    const validPoints: number[] = [];
    const invalidPoints: number[] = [];
    const pendingPoints: number[] = [];
    xAxisTimeSlot.forEach((timeSlot: string) => {
      const slotData = aggregatePointsByTimeSlot[timeSlot];
      validPoints.push(slotData['validPoints']);
      pendingPoints.push(slotData['pendingPoints']);
      invalidPoints.push(slotData['invalidPoints']);
    });

    this.option = this.getAggregatePointsChartOptions(
        eTheme, validPoints, pendingPoints, invalidPoints);

    this.chartLegend = [
      {
        title: 'Valid',
        iconColor: '#3398DB',
      },
      {
        title: 'Pending',
        iconColor: '#fce181',
      },
      {
        title: 'Invalid',
        iconColor: '#C23531',
      },
    ];
    this.option.xAxis.data = xAxisTimeSlot;
    this.option = { ...this.option };
  }

  getAggregatePointsChartOptions(eTheme, validPoints, pendingPoints, invalidPoints) {
    return {
      renderer: 'svg',
      grid: {
        left: 60,
        top: 20,
        right: 20,
        bottom: 50,
      },
      tooltip: {
        trigger: 'axis',
        position: function (pos, params, dom, rect, size) {
          // Tooltip will be fixed on the right if mouse hovering on the left,
          // and on the left if hovering on the right.
          const obj = { top: 60 };
          obj[['left', 'right'][+(pos[0] < size.viewSize[0] / 2)]] = '20%';
          return obj;
        },
        axisPointer: {
          type: 'cross',
          lineStyle: {
            color: eTheme.tooltipLineColor,
            width: eTheme.tooltipLineWidth,
          },
        },
        textStyle: {
          color: eTheme.tooltipTextColor,
          fontSize: eTheme.tooltipFontSize,
          fontWeight: eTheme.tooltipFontWeight,
        },
        backgroundColor: eTheme.tooltipBg,
        borderColor: eTheme.tooltipBorderColor,
        borderWidth: 1,
        extraCssText: eTheme.tooltipExtraCss,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        offset: 5,
        data: [],
        axisTick: {
          show: false,
        },
        axisLabel: {
          color: eTheme.axisTextColor,
          fontSize: eTheme.axisFontSize,
          interval: 17, // Display x-label once per 3 hours
        },
        axisLine: {
          lineStyle: {
            color: eTheme.axisLineColor,
            width: '2',
          },
        },
      },
      yAxis: {
        type: 'value',
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: eTheme.axisLineColor,
            width: '1',
          },
        },
        axisLabel: {
          color: eTheme.axisTextColor,
          fontSize: eTheme.axisFontSize,
        },
        axisTick: {
          show: false,
        },
        splitLine: {

          lineStyle: {
            color: eTheme.yAxisSplitLine,
            width: '1',
          },
        },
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
}
