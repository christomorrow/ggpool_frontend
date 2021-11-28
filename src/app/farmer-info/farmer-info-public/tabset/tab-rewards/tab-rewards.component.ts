import { Component, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { map } from 'rxjs/operators';

import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';
import { FarmerInfo, BlockReward } from '../../../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public-rewards',
  styleUrls: ['./tab-rewards.component.scss'],
  templateUrl: './tab-rewards.component.html',
})
export class TabRewardsComponent implements OnInit, OnChanges {

  source: LocalDataSource = new LocalDataSource();
  echartsInstance: any;
  option: any;
  chartLegend: { iconColor: string; title: string }[];

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute) {
  }

  ngOnInit() {
    this.themeService.getJsTheme()
      .subscribe(theme => {
        const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
        const queryParams = { launcher_id: launcherId };
        const eTheme: any = theme.variables.poolNetspace;

        this.setOptions(eTheme);

        this.apiService.getFarmerInfo(queryParams)
          .subscribe((farmerInfo: FarmerInfo) => {
            this.loadLastFiftyBlocksChart(eTheme, { ...farmerInfo });
            this.loadBlockRewardsTable(eTheme, { ...farmerInfo });
          });
      });
  }

  ngOnChanges(): void {

    /*
     * TODO: Check if we really need this function. We might not if we don't plan to periodically update
     * the chart. I don't think this function ever triggers in its current state.
     */

    if (this.option) {
      this.option = { ...this.option };
    }
  }

  loadLastFiftyBlocksChart(eTheme, farmerInfo: FarmerInfo) {
    const chartLine = this.getLastFiftyBlocksChartLine(eTheme);

    const chartData = farmerInfo.block_rewards.reduce((accumulator, reward: BlockReward) => {
      accumulator['blockNum'].push(reward.block);
      accumulator['sharePercent'].push(reward.share);
      return accumulator;
    }, { 'blockNum': [], 'sharePercent': [] });

    chartLine.data = chartData.sharePercent;
    this.option.xAxis.data = ['1', '2', '3'];
    this.option.series = [chartData.sharePercent];
    this.option = { ...this.option };
  }

  loadBlockRewardsTable(eTheme, farmerInfo: FarmerInfo) {
    const discount = farmerInfo.discount;
    const totalDiscount = 1 - discount.rank - discount.tenure - discount.promo;

    /*
     * TODO: We want to eventually change the first value of Math.max to 0.75.
     */

    const feePercent = Math.max(0, totalDiscount);
    const precisionDigits = 4;

    farmerInfo.block_rewards.forEach((reward: BlockReward) => {
      reward['fee_percent'] = `${feePercent.toFixed(precisionDigits)}%`;
    });
    this.source.load(farmerInfo.block_rewards);
  }

  onChartInit(echarts) {
    this.echartsInstance = echarts;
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
          interval: 4, // TODO: Experiment with X-Axis name display interval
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

  getLastFiftyBlocksChartLine(eTheme) {
    return {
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
      data: [],
    };
  }

  settings = {
    actions: {
        add: false,
        edit: false,
        delete: false,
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
      },
      fee_percent: {
        title: 'Fee %',
        type: 'text',
        filter: false,
        sort: false,
      },
    },
  };
}
