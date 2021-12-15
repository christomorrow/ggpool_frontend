import { Component, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { takeWhile } from 'rxjs/operators';

import { BaseComponent } from '../../../../@core/base/base.component';
import { Netspace, BlockReward, FarmerInfo, PlotSize, Partial } from '../../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-farmer-info-public-harvesters',
  styleUrls: ['./tab-harvesters.component.scss'],
  templateUrl: './tab-harvesters.component.html',
})
export class TabHarvestersComponent extends BaseComponent implements OnInit, OnChanges {

  source: LocalDataSource = new LocalDataSource();
  echartsInstance: any;
  option: any;
  chartLegend: { iconColor: string; title: string }[];
  aggregateSpaceChartSub;
  farmerInfoSub;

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

        this.setOptions(eTheme);

        this.aggregateSpaceChartSub = this.apiService.getAggregateSpaceChart(queryParams)
         .subscribe((aggregateSpaceByTimeSlot) => {
            this.loadEstimatedSpaceChart(eTheme, aggregateSpaceByTimeSlot);
          });

        this.farmerInfoSub = this.apiService.getFarmerInfo(queryParams)
          .subscribe((farmerInfo: FarmerInfo) => {
            // TODO: This is still a placeholder
            this.loadBlockRewardsTable(eTheme, { ...farmerInfo });
          });
      });
  }

  /*
   * TODO: Determine if we need to pass in the `theme` to both load functions. I believe we do
   * eventually need it if we want to cleanly incorpporate Nebular's theming mechanism.
   */

  loadEstimatedSpaceChart(eTheme, aggregateSpaceByTimeSlot) {
    const currentDate: Date = new Date();
    const currentHour: number = currentDate.getHours();
    const currentMin: number = currentDate.getMinutes();

    // This will be used to rearrange the x and y data based on the current time.
    // We want to show a 24-hour window where the start/end times are now.
    const slicePoint: number = currentHour * 6 + Math.ceil(currentMin / 10);

    // It is important to sort the keys because attributes of an object are not
    // ordered the same way it is created or inserted. Looping through attributes
    // of an Object is non-deterministic. Here, we want the timeslots to be sorted.
    let xAxisTimeSlot: string[] = Object.keys(aggregateSpaceByTimeSlot).sort();

    // Now that the time slot keys are sorted, we need to reorder it based on
    // the current time.
    const xAxisStartSlice: string[] = xAxisTimeSlot.slice(slicePoint);
    const xAxisEndSlice: string[] = xAxisTimeSlot.slice(0, slicePoint);

    xAxisTimeSlot = xAxisStartSlice.concat(xAxisEndSlice);

    // Now grab the aggregate space of each time in the same order as the reordered
    // time slots.
    const estSpace: number[] = [];
    const estAvgSpace: number[] = [];

    xAxisTimeSlot.forEach((timeSlot: string) => {
      const slotData = aggregateSpaceByTimeSlot[timeSlot];

      estSpace.push(slotData['estSpace']);
      estAvgSpace.push(slotData['estAvgSpace']);
    });

    const yAxisEstSpace = this.getChartSeriesEstSpace(eTheme, estSpace);
    const yAxisEstAvgSpace = this.getChartSeriesEstAvgSpace(eTheme, estAvgSpace);

    /*
     * TODO: Clean up how we separately hardcode the `iconColor` here and also
     * grab the same value in the above `getChartSeriesXXX` functions.
     */

    this.chartLegend = [
      {
        title: 'Estimated Space',
        iconColor: eTheme.secondLineGradFrom,
      },
      {
        title: 'Estimated Average Space',
        iconColor: eTheme.thirdLineGradFrom,
      },
    ];
    this.option.xAxis.data = xAxisTimeSlot;
    this.option.series = [yAxisEstSpace, yAxisEstAvgSpace];
    this.option = { ...this.option };
  }

  loadBlockRewardsTable(eTheme, farmerInfo: FarmerInfo) {
    const discount = farmerInfo.discount;
    const totalDiscount = 1 - discount.rank - discount.tenure - discount.promo;

    /*
     * TODO: We want to eventually change the first value of Math.max to 0.75 or to some other
     * non-zero threshold.
     */

    const feePercent = Math.max(0, totalDiscount);

    farmerInfo.block_rewards.forEach((reward: BlockReward) => {
      reward['fee_percent'] = feePercent;
    });
    this.source.load(farmerInfo.block_rewards);
  }

  setOptions(eTheme) {
    this.option = {
      renderer: 'svg',
      grid: {
        left: 40,
        top: 20,
        right: 20,
        bottom: 50,
      },
      tooltip: {
        trigger: 'axis',
        position: (point, params, dom, rect, size) => {
          // fixed at top
          return [point[0], '10%'];
        },
        Americas: {
          color: eTheme.secondLineGradFrom,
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
      ],
    };
  }

  getChartSeriesEstSpace(eTheme, data) {
    return {
      name: 'Estimated Space',
      type: 'line',
      smooth: true,
      symbolSize: 20,
      itemStyle: {
        normal: {
          opacity: 0,
        },
        emphasis: {
          color: '#ffffff',
          borderColor: eTheme.itemBorderColor,
          borderWidth: 2,
          opacity: 1,
        },
      },
      lineStyle: {
        normal: {
          width: eTheme.lineWidth,
          type: eTheme.lineStyle,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: eTheme.secondLineGradFrom,
          }, {
            offset: 1,
            color: eTheme.secondLineGradTo,
          }]),
        },
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: eTheme.secondAreaGradFrom,
          }, {
            offset: 1,
            color: eTheme.secondAreaGradTo,
          }]),
        },
      },
      data: data,
    };
  }

  getChartSeriesEstAvgSpace(eTheme, data) {
    return {
      name: 'Estimated Average Space',
      type: 'line',
      smooth: true,
      symbolSize: 20,
      itemStyle: {
        normal: {
          opacity: 0,
        },
        emphasis: {
          color: '#ffffff',
          borderColor: eTheme.itemBorderColor,
          borderWidth: 2,
          opacity: 1,
        },
      },
      lineStyle: {
        normal: {
          width: eTheme.lineWidth,
          type: eTheme.lineStyle,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: eTheme.thirdLineGradFrom,
          }, {
            offset: 1,
            color: eTheme.thirdLineGradTo,
          }]),
        },
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: eTheme.thirdAreaGradFrom,
          }, {
            offset: 1,
            color: eTheme.thirdAreaGradTo,
          }]),
        },
      },
      data: data,
    };
  }

  tableSettings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    pager : {
      display: false,
    },
    // 'filter' and 'sort' are column attributes defined in `ng2-smart-table`.
    columns: {
      block: {
        title: 'Block #',
        type: 'text',
        filter: false,
        sort: false,
      },
      date: {
        title: 'Date',
        type: 'text',
        filter: false,
        sort: false,
      },
      reward: {
        title: 'Reward (XCH)',
        type: 'text',
        filter: false,
        sort: false,
      },
      share: {
        title: 'Block Reward %',
        type: 'text',
        filter: false,
        sort: false,
      },
      fee: {
        title: 'Fees (XCH)',
        type: 'text',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          return value.toFixed(12);
        },
      },
      fee_percent: {
        title: 'Fee %',
        type: 'text',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          return value.toFixed(4) + '%';
        },
      },
    },
  };
}
