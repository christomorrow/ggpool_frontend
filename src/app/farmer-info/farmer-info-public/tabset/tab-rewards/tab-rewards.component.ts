import { Component, OnInit } from '@angular/core';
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
export class TabRewardsComponent implements OnInit {

  source: LocalDataSource = new LocalDataSource();
  echartsInstance: any;
  option: any;
  chartLegend: { iconColor: string; title: string }[];

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService) {
  }

  ngOnInit() {
    this.themeService.getJsTheme()
      .subscribe(theme => {
        const eTheme: any = theme.variables.poolNetspace;

        this.apiService.getFarmerInfo()
          .subscribe((farmerInfo: FarmerInfo) => {
            this.loadLastFiftyBlocksChart(eTheme, farmerInfo);
            this.loadBlockRewardsTable(farmerInfo);
          });
      });
  }

  loadLastFiftyBlocksChart(eTheme, farmerInfo: FarmerInfo) {
    this.option = this.getLastFiftyBlocksChartLine(eTheme);
  }

  loadBlockRewardsTable(farmerInfo: FarmerInfo) {
    const fee_percent = 1 - farmerInfo.discount;

    farmerInfo.block_rewards.forEach((reward: BlockReward) => {
      reward['fee_percent'] = `${fee_percent}%`;
    });
    this.source.load(farmerInfo.block_rewards);
  }

  onChartInit(echarts) {
    this.echartsInstance = echarts;
  }

  getLastFiftyBlocksChartLine(eTheme) {
    return         {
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
