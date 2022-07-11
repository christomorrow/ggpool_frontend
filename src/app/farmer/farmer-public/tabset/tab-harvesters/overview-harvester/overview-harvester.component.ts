import { Component, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { delay } from 'rxjs/operators';

import { Utils } from '../../../../../@core/utils/utils';
import { BaseComponent } from '../../../../../@core/base/base.component';
import { Netspace, BlockReward, FarmerInfo, PlotSize, Harvester } from '../../../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../../../@core/service/ggpool-api.service';
import { GGPoolAccountService } from '../../../../../@core/service/ggpool-account.service';

import { HarvesterPartialSparklineComponent } from '../partial-sparkline/harvester-partial-sparkline.component';
import { TextLiveCellComponent } from './table-cell/text-live-cell.component';
import { HarvesterIdCellComponent } from './table-cell/harvester-id-cell.component';

@Component({
  selector: 'ngx-overview-harvester',
  styleUrls: ['./overview-harvester.component.scss'],
  templateUrl: './overview-harvester.component.html',
})
export class OverviewHarvesterComponent extends BaseComponent implements OnInit, OnChanges {

  source: LocalDataSource = new LocalDataSource();
  echartsInstance: any;
  option: any;
  chartLegend: { iconColor: string; title: string }[];
  harvesters: Harvester[];
  aggregateSpaceChartSub;
  harvesterChartSub;

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute,
              public account: GGPoolAccountService) {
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
      // Add tiny delay to fix chart loading flakiness.
      // TODO: Investigate a proper fix.
      .pipe(
        delay(100),
      )
      .subscribe(theme => {
        const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
        const queryParams = { launcher_id: launcherId.replace(/^(0x)/, '') };
        const eTheme: any = theme.variables.poolNetspace;

        this.setOptions(eTheme);

        this.aggregateSpaceChartSub = this.apiService.getAggregateSpaceChart(queryParams)
         .subscribe((aggregateSpaceByTimeSlot) => {
            this.loadEstimatedSpaceChart(eTheme, aggregateSpaceByTimeSlot);
          });

        // Only load table data if harvester row has changed, otherwise indivial cell will refresh
        // its own data and view.
        this.harvesterChartSub = this.apiService.getHarvesterTable(queryParams)
          .subscribe((harvesters: Harvester[]) => {
            let hiddenHarvesters = new Set();
            if (this.account.accountInfo) {
              hiddenHarvesters = new Set(
                  this.account.accountInfo.harvesters.filter(h => h.setting.hide).map(h => h.id));
            }
            const visibleHarvesters = harvesters.filter(h => !h.hide && !hiddenHarvesters.has(h.harvester_id));
            if (this.harvesterChanged(visibleHarvesters)) {
              for (const value of visibleHarvesters.values()) {
                // Injects harvester data observer to individual cell can subscribe to.
                value.api_service_observer = this.apiService.getHarvesterTable(queryParams);
              }
              this.source.load(visibleHarvesters);
              this.harvesters = visibleHarvesters;
            }
          });
      });
  }

  harvesterChanged(harvesters) {
    if (this.harvesters === undefined) {
      return true;
    }
    const aKeys = this.harvesters.keys();
    const bKeys = harvesters.keys();
    return JSON.stringify(aKeys) !== JSON.stringify(bKeys);
  }

  /*
   * TODO: Determine if we need to pass in the `theme` to both load functions. I believe we do
   * eventually need it if we want to cleanly incorpporate Nebular's theming mechanism.
   */

  loadEstimatedSpaceChart(eTheme, aggregateSpaceByTimeSlot) {
    // Now grab the aggregate space of each time in the same order as the reordered
    // time slots.
    const estSpace: number[] = [];
    for (const value of aggregateSpaceByTimeSlot.values()) {
      if ('estSpace' in value) {
        estSpace.push(Utils.roundPrecision(value['estSpace'], 3));
      }
    }

    const estAvgSpace: number[] = Utils.getAverageSeries(estSpace);

    const yAxisEstSpace = this.getChartSeriesEstSpace(eTheme, estSpace);
    const yAxisEstAvgSpace = this.getChartSeriesEstAvgSpace(eTheme, estAvgSpace);

    /*
     * TODO: Clean up how we separately hardcode the `iconColor` here and also
     * grab the same value in the above `getChartSeriesXXX` functions.
     */

    this.chartLegend = [
      {
        title: 'Space (TiB)',
        iconColor: eTheme.secondLineGradFrom,
      },
      {
        title: 'Average Space (TiB)',
        iconColor: eTheme.thirdLineGradFrom,
      },
    ];
    const xAxisSeries = [...aggregateSpaceByTimeSlot.keys()].map(function(element) {
      return element.replace(/^\d+:/g, '');
    });
    this.option.xAxis.data = xAxisSeries;
    this.option.series = [yAxisEstSpace, yAxisEstAvgSpace];
    this.option = { ...this.option };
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
      // TODO: Figure out why using the theme fields below don't work. For now we have
      // hardcoded the colors.
      // color: [eTheme.secondLineGradForm, eTheme.thirdLineGradForm],
      color: ['#3366ff', '#00d68f'],
      tooltip: {
        trigger: 'axis',
        confine: true,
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
          interval: (window.innerWidth > 480) ? 17 : 25, // Display x-label once per 3 hours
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
      name: 'Estimated Space (TiB)',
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
      name: 'Average Space (TiB)',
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
    hideSubHeader: true,
    hideHeader: true,
    noDataMessage: '',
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
      alias: {
        title: '',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: HarvesterIdCellComponent,
        onComponentInitFunction(instance) {
          instance.enable = true;
        },
      },
      health: {
        title: '',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: TextLiveCellComponent,
        onComponentInitFunction(instance) {
          instance.dataKey = 'health';
          instance.showTooltip = true;
          instance.valuePrepareFunction = (health, harvester) => {
            let online = health.online;
            // TODO: Resolve this in the backend.
            const currentDate: Date = new Date();
            const lastSeenDate: Date = new Date(harvester.last_seen);
            const msDiff: number = currentDate.getTime() - lastSeenDate.getTime();
            const secDiff: number = Math.floor(msDiff / 1000);
            const minDiff: number = secDiff / 60;
            if (minDiff > 20 && harvester.plot_size > 200) {
              online = false;
            } else if (minDiff > 30 && harvester.plot_size > 100) {
              online = false;
            } else if (minDiff > 40 && harvester.plot_size > 30) {
              online = false;
            } else if (minDiff > 50 && harvester.plot_size > 20) {
              online = false;
            } else if (minDiff > 160 && harvester.plot_size > 0) {
              online = false;
            } else if (harvester.plot_size <= 0) {
              online = false;
            } else {
              online = true;
            }

            instance.renderValue = '🌱';
            if (online) {
              const valid_partial = harvester.partials.filter(p => p.valid).length;
              const invalid_partial = harvester.partials.filter(p => !p.valid).length;
              const percent_valid = (valid_partial / (invalid_partial + valid_partial)) * 100;
              if (percent_valid < 95.0) {
                instance.styleClass = 'unhealthy';
                instance.tooltipContent = `Low partials. ${percent_valid.toFixed(1)} valid partials.`;
              } else {
                instance.tooltipContent = `Your harvester looks healthy. ${percent_valid.toFixed(1)}% valid partials.`;
              }
            } else {
              instance.styleClass = 'offline';
              instance.tooltipContent = 'Offline';
            }
          };
        },
      },
      last_seen: {
        title: '',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: TextLiveCellComponent,
        onComponentInitFunction(instance) {
          instance.dataKey = 'last_seen';
          instance.valuePrepareFunction = (value) => {
            // TODO: We can probably make this more efficient by not creating a new
            // Date object for the current date each time.
            const currentDate: Date = new Date();
            const lastSeenDate: Date = new Date(value);
            const msDiff: number = currentDate.getTime() - lastSeenDate.getTime();
            const secDiff: number = Math.floor(msDiff / 1000);
            const minDiff: number = secDiff / 60;
            const hourDiff: number = minDiff / 60;
            const dayDiff: number = hourDiff / 24;
            if (dayDiff >= 1) {
              instance.renderValue = `${Math.floor(dayDiff)}d`;
            } else if (hourDiff >= 1) {
              instance.renderValue = `${Math.floor(hourDiff)}h`;
            } else if (minDiff >= 1) {
              instance.renderValue = `${Math.floor(minDiff)}m`;
            } else if (secDiff >= 1) {
              instance.renderValue = `${Math.floor(secDiff)}s`;
            } else {
              instance.renderValue = `1s`;
            }
            if (hourDiff > 1) {
              instance.styleClass = 'offline';
              instance.tooltipContent = 'This harvester has not send in partial recently.';
            } else {
              instance.styleClass = '';
            }
          };
        },
      },
      plot_size: {
        title: '',
        type: 'custom',
        filter: false,
        sort: false,
        width: '50px',
        renderComponent: TextLiveCellComponent,
        onComponentInitFunction(instance) {
          instance.dataKey = 'plot_size';
          instance.valuePrepareFunction = (value, harvester) => {
            // const spaces = Utils.formatTebibyte(value, 3);
            // Always pad zeroes to the right.
            instance.renderValue = Utils.roundPrecision(value, 1).toFixed(1);
            instance.renderUnit = 'TiB';
            instance.styleClass = harvester.health.online ? '' : 'offline';
          };
        },
      },
      partials: {
        title: '',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: HarvesterPartialSparklineComponent,
      },
    },
  };
}
