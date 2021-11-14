import { Component, OnInit, OnChanges, OnDestroy } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';

import { LayoutService } from '../../../@core/utils/layout.service';

import { Netspace } from '../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-pool-netspace-chart',
  styleUrls: ['./charts-common.component.scss'],
  templateUrl: './pool-netspace-chart.component.html',
})
export class PoolNetspaceChartComponent implements OnInit, OnDestroy, OnChanges {

  private alive = true;

  echartsInstance: any;
  option: any;
  chartLegend: {iconColor: string; title: string}[];

  constructor(private themeService: NbThemeService,
              private layoutService: LayoutService,
              private apiService: GGPoolApiService) {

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

        this.apiService.getPoolNetspaceChart()
          .subscribe((poolNetspace: { [region: string]: Netspace[] }) => {

            const regionDataPoints = {};

            for (const region in poolNetspace) {

              if (poolNetspace.hasOwnProperty(region)) {
                const dataPoints: number[] = poolNetspace[region].reduce((accumulator, dataPoint) => {
                  accumulator.push(dataPoint.size);
                  return accumulator;
                }, []);

                regionDataPoints[region] = dataPoints;
              }
            }

            const firstLine = this.getFirstLine(eTheme);
            const secondLine = this.getSecondLine(eTheme);
            const thirdLine = this.getThirdLine(eTheme);

            firstLine['name'] = 'Global';
            firstLine.data = regionDataPoints['Global'];
            secondLine['name'] = 'Americas';
            secondLine.data = regionDataPoints['Americas'];
            thirdLine['name'] = 'Europe';
            thirdLine.data = regionDataPoints['Europe'];

            this.setLegend(eTheme, Object.keys(regionDataPoints));

            this.option.xAxis.data = poolNetspace['Global'].reduce((accumulator, dataPoint) => {
              accumulator.push(dataPoint.date);
              return accumulator;
            }, []);
            this.option.series = [firstLine, secondLine, thirdLine];

            /*
	     * You are required to change the reference of what this variable is pointing to in order
	     * for echarts to detect changes. Changing elements within the object will not be detected.
	     */

            this.option = { ...this.option };
          });
      });
  }

  setLegend(theme, regions: string[]) {
    const legendColors = [
      theme.firstAreaGradFrom,
      theme.secondAreaGradFrom,
      theme.thirdAreaGradFrom,
    ];

    /*
     * We want the `Global` region to be first so that we can apply the firstLine CSS theme to it. The
     * firstLine CSS theme is a little bit different than the others because it shows an area_under_the_curve.
     */

    regions.sort((first, second) => {
      if (first === 'Global') {
        return -1;
      }
      if (second === 'Global') {
        return 1;
      }
      return first.localeCompare(second);
    });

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
          interval: 1, // TODO: Experiment with X-Axis name display interval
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
   * Use getFirstLine for the 'Global' netspace that is a sum of all the other regions per day.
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

  getNewSeries(series, data: number[][]) {
    return series.map((line, index) => {
      return {
        ...line,
        data: data[index],
      };
    });
  }

  getNewXAxis(xAxis, chartLabel: string[]) {
    return {
      ...xAxis,
      data: chartLabel,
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
