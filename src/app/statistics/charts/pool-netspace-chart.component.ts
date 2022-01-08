import { Component, OnInit, OnChanges, OnDestroy } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';

import { LayoutService } from '../../@core/utils/layout.service';

import { BaseComponent } from '../../@core/base/base.component';
import { Netspace } from '../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { Utils } from '../../@core/utils/utils';

@Component({
  selector: 'ngx-pool-netspace-chart',
  styleUrls: ['./charts-common.component.scss'],
  templateUrl: './pool-netspace-chart.component.html',
})
export class PoolNetspaceChartComponent extends BaseComponent implements OnInit, OnDestroy, OnChanges {

  private alive = true;

  echartsInstance: any;
  option: any;
  chartLegend: { iconColor: string; title: string }[];
  poolNetspaceChartSub;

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

        this.poolNetspaceChartSub = this.apiService.getPoolNetspaceChart()
          .subscribe((poolNetspaces: Netspace[]) => {

            const combinedKey = 'Combined';
            let regionKeys: string[] = [];

            if (poolNetspaces.length > 0) {
              regionKeys = regionKeys.concat(Object.keys(poolNetspaces[0].size));
            }

            const dates = poolNetspaces.reduce((accumulator, netspace: Netspace) => {

              const yearMonthDay = new Date(netspace.date).toISOString().split('T')[0];

              accumulator.push(yearMonthDay);
              return accumulator;
            }, []);

            const regionSizes = {};

            poolNetspaces.forEach((netspace: Netspace) => {
              let sizeSum: any = 0;

              regionKeys.forEach((region: string) => {
                const regionSize = Utils.roundPrecision(netspace.size[region], 3);

                if (region in regionSizes) {
                  regionSizes[region].push(regionSize);
                } else {
                  regionSizes[region] = [regionSize];
                }
                sizeSum += netspace.size[region];
              });

              sizeSum = Utils.roundPrecision(sizeSum, 3);
              if (combinedKey in regionSizes) {
                regionSizes[combinedKey].push(sizeSum);
              } else {
                regionSizes[combinedKey] = [sizeSum];
              }
            });

            /*
	     * TODO: There is a lot of repeated code here. Think of a way to clean this up.
	     */

            const firstLine = this.getFirstLine(eTheme);
            const secondLine = this.getSecondLine(eTheme);
            const thirdLine = this.getThirdLine(eTheme);
            const fourthLine = this.getFourthLine(eTheme);

            firstLine['name'] = combinedKey;
            firstLine.data = regionSizes['Combined'];
            secondLine['name'] = 'Americas';
            secondLine.data = regionSizes['Americas'];
            thirdLine['name'] = 'Europe';
            thirdLine.data = regionSizes['Europe'];
            fourthLine['name'] = 'Asia';
            fourthLine.data = regionSizes['Asia'];

            this.setLegend(eTheme, [combinedKey, 'Americas', 'Europe', 'Asia']);
            this.option.xAxis.data = dates;
            this.option.series = [firstLine, secondLine, thirdLine, fourthLine];
            this.option = { ...this.option };
          });
      });
  }

  setLegend(theme, regions: string[]) {
    const legendColors = [
      theme.firstAreaGradFrom,
      theme.secondLineGradFrom,
      theme.thirdLineGradFrom,
      theme.fourthLineGradFrom,
    ];

    this.chartLegend = regions.reduce((accumulator, region, index) => {
      accumulator.push({
        title: region,
        iconColor: legendColors[index],
      });

      return accumulator;
    }, []);
  }

  setOptions(eTheme) {
    this.option = {
      renderer: 'svg',
      grid: {
        left: 60,
        top: 20,
        right: 20,
        bottom: 50,
      },
      color: ['#151a30', '#007bff', '#20c997', '#ffc107'],  // Set legend tooltip colors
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
          interval: (window.innerWidth > 480) ? 4 : 20, // TODO: Experiment with X-Axis name display interval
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

  /*
   * Use getFirstLine for the 'Combined' netspace that is a sum of all the other regions per day.
   * The display for the first line is an area_under_the_curve chart.
   */

  getFirstLine(eTheme) {
    return {
      type: 'line',
      smooth: true,
      symbolSize: 20,
      itemStyle: {
        normal: {
          opacity: 0,
        },
        emphasis: {
          opacity: 0,
        },
      },
      lineStyle: {
        normal: {
          width: 0,
        },
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: eTheme.firstAreaGradFrom,
          }, {
            offset: 1,
            color: eTheme.firstAreaGradTo,
          }]),
          opacity: 1,
        },
      },
      data: [],
    };
  }

  getSecondLine(eTheme) {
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

  getThirdLine(eTheme) {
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
      data: [],
    };
  }

  getFourthLine(eTheme) {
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
