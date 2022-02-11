import { Component, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { takeWhile } from 'rxjs/operators';

import { BaseComponent } from '../../../../@core/base/base.component';
import { Netspace, BlockReward, FarmerInfo } from '../../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';
import { LinkedTableCellComponent } from '../../../../common/table/linked-table-cell.component';

@Component({
  selector: 'ngx-farmer-info-public-rewards',
  styleUrls: ['./tab-rewards.component.scss'],
  templateUrl: './tab-rewards.component.html',
})
export class TabRewardsComponent extends BaseComponent implements OnInit, OnChanges {

  source: LocalDataSource = new LocalDataSource();
  echartsInstance: any;
  option: any;
  chartLegend: { iconColor: string; title: string }[];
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

        this.farmerInfoSub = this.apiService.getFarmerInfo(queryParams)
          .subscribe((farmerInfo: FarmerInfo) => {
            this.loadLastFiftyBlockRewardsChart(eTheme, { ...farmerInfo });
            this.loadBlockRewardsTable(eTheme, { ...farmerInfo });
          });
      });
  }

  /*
   * TODO: Determine if we need to pass in the `theme` to both load functions. I believe we do
   * eventually need it if we want to cleanly incorpporate Nebular's theming mechanism.
   */

  loadLastFiftyBlockRewardsChart(eTheme, farmerInfo: FarmerInfo) {

    const chartData = farmerInfo.block_rewards.reduce((accumulator, reward: BlockReward) => {
      accumulator['blockNum'].push(reward.block);
      accumulator['sharePercent'].push(reward.share);
      return accumulator;
    }, { 'blockNum': [], 'sharePercent': [] });

    const series = this.getChartSeries(eTheme, chartData['sharePercent']);

    // Note: fourthLineGradForm is also used inside `getChartSeries()`.
    // TODO: We should clean up these variable names.
    this.chartLegend = [
      {
        title: 'Your Share %',
        iconColor: eTheme.fourthLineGradFrom,
      },
    ];
    this.option.xAxis.data = chartData['blockNum'];
    this.option.series = [series];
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
    const block_rewards = [...farmerInfo.block_rewards].reverse();
    this.source.load(block_rewards);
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
          interval: 4, // Skip displaying 4 x-labels each time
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

  getChartSeries(eTheme, data) {
    return {
      name: 'Your Share %',
      type: 'line',
      smooth: true,
      symbolSize: 20,
      color: ['#ffc107'],  // This sets the tooltip legend colors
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
            color: eTheme.fourthLineGradFrom,
          }, {
            offset: 1,
            color: eTheme.fourthLineGradTo,
          }]),
        },
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: eTheme.fourthAreaGradFrom,
          }, {
            offset: 1,
            color: eTheme.fourthAreaGradTo,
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
      display: true,
    },
    // 'filter' and 'sort' are column attributes defined in `ng2-smart-table`.
    columns: {
      block: {
        title: 'Block',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkedTableCellComponent,
        onComponentInitFunction(instance) {
          instance.link = 'https://www.chiaexplorer.com/blockchain/block/height/';
        },
      },
      date: {
        title: 'Date',
        type: 'text',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          return new Date(value).toLocaleString();
        },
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
        valuePrepareFunction: (value, row, cell) => {
          return (value > 0 ? value.toFixed(4) : 0) + '%';
        },
      },
      fee: {
        title: 'Fees (XCH)',
        type: 'text',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          return value > 0 ? value.toFixed(4) : 0;
        },
      },
      fee_percent: {
        title: 'Fee %',
        type: 'text',
        filter: false,
        sort: false,
        valuePrepareFunction: (value, row, cell) => {
          return (value > 0 ? value.toFixed(4) : 0) + '%';
        },
      },
    },
  };
}
