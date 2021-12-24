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
    const chartSeries = this.createTimeBuckets(plotSizes);

    this.themeService.getJsTheme()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(theme => {
        const eTheme: any = theme.variables.poolNetspace;

        this.loadSpaceSparklineChart(theme, chartSeries);
      });
  }

  createTimeBuckets(plotSizes: PlotSize[]) {
    const spaceKey: string = 'space';
    const spaceSparklineData = {};

    // 1. Generate 10 minute slots for one day as dictionary keys
    for (let hour: number = 0; hour < 24; hour++) {
      for (let min: number = 0; min < 60; min += 10) {

        const hourStr: string = hour.toString().padStart(2, '0');
        const minStr: string = min.toString().padStart(2, '0');
        const timeStr: string = `${hourStr}:${minStr}`;

        spaceSparklineData[timeStr] = {};
        spaceSparklineData[timeStr][spaceKey] = 0;
      }
    }

    // 2. Separate out PlotSize into 10 minute time slots
    const slottedPlotSizeList: { [timeSlot: string]: PlotSize[] } = {};

    for (let i = 0; i < plotSizes.length; i++) {
      const plotSize = plotSizes[i];
      const dataDate: Date = new Date(plotSize.date);
      const bucketHour: number = dataDate.getHours();
      const bucketMin: number = dataDate.getMinutes();
      const bucketHourStr: string = bucketHour.toString().padStart(2, '0');
      const bucketMinStr: string = (Math.floor(bucketMin / 10) * 10)
                                        .toString()
                                        .padStart(2, '0');

      const bucketTimeStr = `${bucketHourStr}:${bucketMinStr}`;

      if (bucketTimeStr in slottedPlotSizeList) {
        slottedPlotSizeList[bucketTimeStr].push(plotSize);
      } else {
        slottedPlotSizeList[bucketTimeStr] = [plotSize];
      }
    }

     // 3. Sum up the values for each slot and insert it into the final structure
     for (const [timeSlot, plotSizeList] of Object.entries(slottedPlotSizeList)) {
       let space = 0;

       plotSizeList.forEach((plotSize: PlotSize) => {
           space += plotSize.size;
       });

       spaceSparklineData[timeSlot][spaceKey] = space;
     }

     return spaceSparklineData;
  }

  loadSpaceSparklineChart(eTheme, slottedPlotSizes) {
    const currentDate: Date = new Date();
    const currentHour: number = currentDate.getHours();
    const currentMin: number = currentDate.getMinutes();

    // This will be used to rearrange the x and y data based on the current time.
    // We want to show a 24-hour window where the start/end times are now.
    const slicePoint: number = currentHour * 6 + Math.ceil(currentMin / 10);

    // It is important to sort the keys because attributes of an object are not
    // ordered the same way it is created or inserted. Looping through attributes
    // of an Object is non-deterministic. Here, we want the timeslots to be sorted.
    let xAxisTimeSlot: string[] = Object.keys(slottedPlotSizes).sort();

    // Now that the time slot keys are sorted, we need to reorder it based on
    // the current time.
    const xAxisStartSlice: string[] = xAxisTimeSlot.slice(slicePoint);
    const xAxisEndSlice: string[] = xAxisTimeSlot.slice(0, slicePoint);

    xAxisTimeSlot = xAxisStartSlice.concat(xAxisEndSlice);

    // Now grab the aggregate data of each time slot in the new order
    const space: number[] = [];

    xAxisTimeSlot.forEach((timeSlot: string) => {
      const slotData = slottedPlotSizes[timeSlot];

      space.push(slotData['space']);
    });

    this.option = this.getChartOptions(eTheme, space);
    this.option.xAxis.data = xAxisTimeSlot;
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
        backgroundColor: eTheme.tooltipBg,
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
