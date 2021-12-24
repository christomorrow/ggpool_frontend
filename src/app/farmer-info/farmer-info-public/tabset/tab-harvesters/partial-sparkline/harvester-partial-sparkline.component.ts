import { Component, OnInit, OnChanges, OnDestroy, Input } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';
import { ViewCell } from 'ng2-smart-table';

import { LayoutService } from '../../../../../@core/utils/layout.service';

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
    const slottedData = this.createTimeBuckets(partials);

    this.themeService.getJsTheme()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(theme => {
        const eTheme: any = theme.variables.poolNetspace;

        this.loadPartialSparklineChart(theme, slottedData);
      });
  }

  createTimeBuckets(partials: Partial[]) {

    /*
     * TODO: We should probably make a utility module for performing transofmrations
     * like this. The data transformation done here is similar to what is being done
     * in getAggregateSpaceChart().
     *
     * Transform data into format:
     * {
     *     "21:00": {
     *         "validPoints": 945,
     *         "invalidPoints": 3,
     *     },
     *     "21:10": {...},
     *     "21:20": {...},
     *     ...,
     *     "20:50": {...},
     * }
     */

     const validPointsKey = 'validPoints';
     const invalidPointsKey = 'invalidPoints';
     const partialSparklineData = {};

     // 1. Generate 10 minute slots for one day as dictionary keys
     for (let hour: number = 0; hour < 24; hour++) {
       for (let min: number = 0; min < 60; min += 10) {

         const hourStr: string = hour.toString().padStart(2, '0');
         const minStr: string = min.toString().padStart(2, '0');
         const timeStr: string = `${hourStr}:${minStr}`;

         partialSparklineData[timeStr] = {};
         partialSparklineData[timeStr][validPointsKey] = 0;
         partialSparklineData[timeStr][invalidPointsKey] = 0;
       }
     }

     // 2. Separate out partials into 10 minute time slots
     const slottedPartialList: { [timeSlot: string]: Partial[] } = {};

     for (let i = 0; i < partials.length; i++) {
       const partial = partials[i];
       const dataDate: Date = new Date(partial.date);
       const bucketHour: number = dataDate.getHours();
       const bucketMin: number = dataDate.getMinutes();
       const bucketHourStr: string = bucketHour.toString().padStart(2, '0');
       const bucketMinStr: string = (Math.floor(bucketMin / 10) * 10)
                                         .toString()
                                         .padStart(2, '0');

       const bucketTimeStr = `${bucketHourStr}:${bucketMinStr}`;

       if (bucketTimeStr in slottedPartialList) {
         slottedPartialList[bucketTimeStr].push(partial);
       } else {
         slottedPartialList[bucketTimeStr] = [partial];
       }
     }

     // 3. Sum up the values for each slot and insert it into the final structure
     for (const [timeSlot, partialList] of Object.entries(slottedPartialList)) {
       let validPoints = 0;
       let invalidPoints = 0;

       partialList.forEach((partial: Partial) => {
         if (partial.valid) {
           validPoints += partial.point;
         } else {
           invalidPoints += partial.point;
         }
       });

       partialSparklineData[timeSlot][validPointsKey] = validPoints;
       partialSparklineData[timeSlot][invalidPointsKey] = invalidPoints;
     }

     return partialSparklineData;
  }

  loadPartialSparklineChart(eTheme, slottedPartials) {
    const currentDate: Date = new Date();
    const currentHour: number = currentDate.getHours();
    const currentMin: number = currentDate.getMinutes();

    // This will be used to rearrange the x and y data based on the current time.
    // We want to show a 24-hour window where the start/end times are now.
    const slicePoint: number = currentHour * 6 + Math.ceil(currentMin / 10);

    // It is important to sort the keys because attributes of an object are not
    // ordered the same way it is created or inserted. Looping through attributes
    // of an Object is non-deterministic. Here, we want the timeslots to be sorted.
    let xAxisTimeSlot: string[] = Object.keys(slottedPartials).sort();

    // Now that the time slot keys are sorted, we need to reorder it based on
    // the current time.
    const xAxisStartSlice: string[] = xAxisTimeSlot.slice(slicePoint);
    const xAxisEndSlice: string[] = xAxisTimeSlot.slice(0, slicePoint);

    xAxisTimeSlot = xAxisStartSlice.concat(xAxisEndSlice);

    // Now grab the aggregate data of each time slot in the new order
    const validPoints: number[] = [];
    const invalidPoints: number[] = [];

    xAxisTimeSlot.forEach((timeSlot: string) => {
      const slotData = slottedPartials[timeSlot];

      validPoints.push(slotData['validPoints']);
      invalidPoints.push(slotData['invalidPoints']);
    });

    this.option = this.getChartOptions(eTheme, validPoints, invalidPoints);
    this.option.xAxis.data = xAxisTimeSlot;
    this.option = { ...this.option };
  }

  getChartOptions(eTheme, validPoints, invalidPoints) {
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
          name: 'Valid',
          stack: 'total',
          type: 'bar',
          barWidth: '50%',
          color: ['#3398DB'],
          data: validPoints,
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
