import { AfterViewInit, Component, Input, OnDestroy, SimpleChanges, OnChanges } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';
import { LayoutService } from '../../../../../@core/utils/layout.service';


@Component({
  selector: 'ngx-fee-pi-chart',
  styleUrls: ['./fee-pi-chart.component.scss'],
  templateUrl: './fee-pi-chart.component.html',
})
export class FeePiChartComponent implements OnDestroy, OnChanges {

  private alive = true;

  @Input() values: { name: string; value: number }[];

  option: any = {};
  chartLegend: { iconColor: string; title: string }[];
  echartsIntance: any;

  constructor(private theme: NbThemeService,
              private layoutService: LayoutService) {
    this.layoutService.onSafeChangeLayoutSize()
      .pipe(
        takeWhile(() => this.alive),
      )
      .subscribe(() => this.resizeChart());
  }

  ngOnChanges(changes: SimpleChanges) {
    this.theme.getJsTheme()
      .pipe(
        takeWhile(() => this.alive),
        delay(1),
      )
      .subscribe(config => {
        const variables: any = config.variables;
        if (this.values !== undefined) {
          this.setOptions(variables, [...this.values]);
        }
    });
  }

  setOptions(variables, values) {
    const visitorsPie: any = variables.visitorsPie;
    const piColors = ['#92A8D1', '#88B04B', '#34568B', '##6B5B95'];
    const data = [];
    values.sort((a, b) => (a.value > b.value ? -1 : 1));
    const leftOverValue = values.reduce((a, b) => a + b['value'], 0);
    values.push({'name': ' ', 'value': leftOverValue});
    let totalValue = 1;
    for (let i = 0; i < values.length; i++) {
      const item = values[i];
      const color = (i === values.length - 1) ? variables.layoutBg : piColors[i];
      if (item.value > 0 && totalValue > 0) {
        data.push(
          {
            value: item.value,
            name: item.name,
            tooltip: {
              show: true,
            },
            label: {
              normal: {
                position: 'inner',
              },
            },
            itemStyle: {
              normal: {
                color: color,
              },
            },
          },
        );
      }
      totalValue -= item.value;
    }
    this.option = {
      tooltip: {
        trigger: 'item',
        formatter: '',
      },
      series: [
        {
          name: ' ',
          clockWise: true,
          hoverAnimation: false,
          type: 'pie',
          center: ['50%', '50%'],
          radius: visitorsPie.firstPieRadius,
          data: data,
        },

      ],
    };
  }

  onChartInit(echarts) {
    this.echartsIntance = echarts;
  }

  resizeChart() {
    if (this.echartsIntance) {
      this.echartsIntance.resize();
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
