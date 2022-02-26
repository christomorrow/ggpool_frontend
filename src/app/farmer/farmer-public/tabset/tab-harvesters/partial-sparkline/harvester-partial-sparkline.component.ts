import { Component, OnInit, OnChanges, OnDestroy, Input, HostBinding } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';
import { ViewCell } from 'ng2-smart-table';

import { LayoutService } from '../../../../../@core/utils/layout.service';

import { Utils } from '../../../../../@core/utils/utils';
import { Partial, Harvester } from '../../../../../@core/data/ggpool-api-types';
import { BaseComponent } from '../../../../../@core/base/base.component';
import { GGPoolApiService } from '../../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-harvester-partial-sparkline',
  styleUrls: ['./harvester-partial-sparkline.component.scss'],
  templateUrl: './harvester-partial-sparkline.component.html',
})
export class HarvesterPartialSparklineComponent
  extends BaseComponent implements OnInit, OnDestroy, OnChanges, ViewCell {
  private alive = true;

  @Input() value: string;
  @Input() rowData: any;
  @Input() public isFullView = false;

  echartsInstance: any;
  option: any;
  harvesterChartSub;
  dataLoaded = false;
  spaceScaleFactor: number = 1;

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private layoutService: LayoutService,
              private activatedRoute: ActivatedRoute) {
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
        const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
        const queryParams = { launcher_id: launcherId.replace(/^(0x)/, '') };

        this.harvesterChartSub = this.apiService.getHarvesterTable(queryParams)
          .subscribe((harvesters: Harvester[]) => {
            // Selects the correct harvester row data for this chart.
            for (const harvester of harvesters.values()) {
              if (harvester.harvester_id === this.rowData.harvester_id) {
                this.loadPartialSparklineChart(theme, harvester.partials, harvester.plot_sizes);
                if (this.dataLoaded) {
                  this.echartsInstance.setOption(this.option);
                }
                this.dataLoaded = true;
              }
            }
          });
      });
  }

  loadPartialSparklineChart(eTheme, partials, plotSizes) {
    const validPartials: Partial[] = [];
    const invalidPartials: Partial[] = [];
    const pendingPartials: Partial[] = [];
    partials.forEach((partial: Partial) => {
      if (partial.valid === 1) {
        validPartials.push(partial);
      } else if (partial.valid === 0) {
        pendingPartials.push(partial);
      } else if (partial.valid === -1) {
        invalidPartials.push(partial);
      }
    });
    const slottedPartials = Utils.createTimeBuckets(
      {
        'validPoints': validPartials,
        'pendingPoints': pendingPartials,
        'invalidPoints': invalidPartials,
      },
      'point',
      true,
    );

    // Now grab the aggregate data of each time slot in the new order
    const validPoints: number[] = [];
    const pendingPoints: number[] = [];
    const invalidPoints: number[] = [];
    for (const value of slottedPartials.values()) {
      validPoints.push(value['validPoints']);
      pendingPoints.push(value['pendingPoints']);
      invalidPoints.push(value['invalidPoints']);
    }

    const slottedPlotSizes = Utils.createTimeBuckets({'size': plotSizes}, 'size', false);
    const plotValues: number[] = [];
    for (const value of slottedPlotSizes.values()) {
      plotValues.push(value['size']);
    }

    // Scale space graph to partial average points.
    const maxSpace = Math.max( ...plotValues.filter(value => value !== undefined) );
    const averagePoint = validPoints.filter(
        value => value !== undefined).reduce((a, b) => a + b) / validPoints.length;

    this.spaceScaleFactor = (maxSpace / averagePoint);
    plotValues.forEach((element, index) => {
      plotValues[index] = element / this.spaceScaleFactor;
    });

    this.option = this.getChartOptions(
        eTheme, validPoints, pendingPoints, invalidPoints, plotValues, this.spaceScaleFactor);
    this.option.xAxis.data = [...slottedPartials.keys()].map(function(element) {
      return element.replace(/^\d+:/g, '');
    });
    this.option = { ...this.option };
  }

  getChartOptions(eTheme, validPoints, pendingPoints, invalidPoints, plotValues, spaceScaleFactor) {
    return {
      renderer: 'svg',
      tooltip: {
        trigger: 'axis',
        appendToBody: true,
        axisPointer: {
          type: 'cross',
        },
        formatter: function (params) {
          if (params instanceof Array) {
            if (params.length) {
              let message = '';
              message += `${ params[0].axisValueLabel }`;
              params.forEach(param => {
                let value = param.value;
                if (param.seriesName === 'Space') {
                  value = Utils.roundPrecision(param.value * spaceScaleFactor, 3);
                }
                message += `<br/>${ param.marker }${ param.seriesName }: ${ value }${ param.unit || '' }`;
              });
              return message;
            } else {
              return null;
            }
          } else {
            let message = '';
            message += `${ params[0].axisValueLabel }`;
            message += `<br/>${ params.marker }${ params.seriesName }: ${ params.value }${ params.unit || '' }`;
            return message;
          }
        },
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
          name: 'Pending',
          stack: 'total',
          type: 'bar',
          barWidth: '50%',
          color: ['#fce181'],
          data: pendingPoints,
        },
        {
          name: 'Invalid',
          stack: 'total',
          type: 'bar',
          barWidth: '50%',
          data: invalidPoints,
        },
        {
          name: 'Space',
          type: 'line',
          color: ['green'],
          data: plotValues,
          showSymbol: false,
          lineStyle: {
            normal: {
              width: 2,
              type: 'solid',
            },
          },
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
    super.ngOnDestroy();
    this.alive = false;
  }
}
