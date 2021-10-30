import { Component } from '@angular/core';

import { PoolNetspaceChart } from '../../../@core/data/pool-netspace-chart';

import { PoolNetspaceChartService } from '../../../@core/mock/pool-netspace-chart.service';

@Component({
  selector: 'ngx-statistics-charts',
  styleUrls: ['./statistics-charts.component.scss'],
  templateUrl: './statistics-charts.component.html',
})
export class StatisticsChartsComponent {

  private alive = true;

  period: string = 'week';
  poolNetspaceChartData: PoolNetspaceChart;

  constructor(private poolNetspaceChartService: PoolNetspaceChartService) {
    this.poolNetspaceChartData = this.poolNetspaceChartService.getPoolNetspaceChartData(this.period);
  }
}
