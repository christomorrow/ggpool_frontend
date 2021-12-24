import { Component, OnInit, OnChanges, OnDestroy } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, map, takeWhile } from 'rxjs/operators';

import { LayoutService } from '../../@core/utils/layout.service';

import { BaseComponent } from '../../@core/base/base.component';
import { TotalFarmedBlock } from '../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-blocks-found-chart',
  styleUrls: ['./charts-common.component.scss'],
  templateUrl: './blocks-found-chart.component.html',
})
export class BlocksFoundChartComponent extends BaseComponent implements OnInit, OnDestroy, OnChanges {

  private alive = true;

  echartsInstance: any;
  option: any;
  chartLegend: {iconColor: string; title: string}[];
  blocksFarmedChartSub;

  constructor(private themeService: NbThemeService,
              private layoutService: LayoutService,
              private apiService: GGPoolApiService) {
    super();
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
    this.themeService.getJsTheme()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(theme => {
        const eTheme: any = theme.variables.poolNetspace;

        this.setOptions(eTheme);
        this.setLegend(eTheme);

        this.blocksFarmedChartSub = this.apiService.getBlocksFarmedChart()
          .pipe(
            map((totalFarmedBlocks: TotalFarmedBlock[]) =>  {

              return totalFarmedBlocks.reduce((accumulator, data) => {
                const yearMonthDay = new Date(data.date).toISOString().split('T')[0];
                const blocks = data.block;

                if (accumulator.length === 0) {
                  accumulator.push([yearMonthDay]);
                  accumulator.push([blocks]);
                } else {
                  accumulator[0].push(yearMonthDay);
                  accumulator[1].push(blocks);
                }
                return accumulator;
              }, []);
            }),
          )
          .subscribe((farmedBlocksArray: Array<Array<{Date, number}>>) => {

            const dates = farmedBlocksArray[0];
            const blocksFound = farmedBlocksArray[1];
            const barChartOptions = this.getBarChartOptions(eTheme);

            barChartOptions.data = blocksFound;

            this.option.series = [barChartOptions];

            /*
	     * You are required to change the reference of what this variable is pointing to in order
	     * for echarts to detect changes. Changing elements within the object will not be detected.
	     */

            this.option.xAxis.data = dates;
            this.option = { ...this.option };
          });
      });
  }

  setLegend(eTheme) {

    /*
     * TODO: Use theming
     */

    this.chartLegend = [
      {
        title: 'Blocks',
        iconColor: '#3398DB',
      },
    ];
  }

  setOptions(eTheme) {
    this.option = {
      renderer: 'svg',
      color: ['#3398DB'],
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        backgroundColor: eTheme.tooltipBg,
      },
      grid: {
        left: 30,
        top: 10,
        right: 20,
        bottom: 10,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        axisLabel: {
          color: eTheme.axisTextColor,
          fontSize: eTheme.axisFontSize,
          interval: 4,
        },
        axisTick: {
          alignWithLabel: true,
        },
        // Fake data. If API request is successful this will get overwritten.
        data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: eTheme.axisTextColor,
          fontSize: eTheme.axisFontSize,
        },
      },
      series: {
        name: 'Blocks',
        type: 'bar',
        barWidth: '60%',
        // Fake data. If API request is successful this will get overwritten.
        data: [10, 52, 200, 334, 390, 330, 220],
      },
    };
  }

  getBarChartOptions(eTheme) {
    return {
      name: 'Blocks',
      type: 'bar',
      barWidth: '60%',
      data: [],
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
    super.ngOnDestroy();
  }
}
