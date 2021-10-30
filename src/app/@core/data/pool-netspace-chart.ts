export interface PoolNetspaceChart {
  chartLabel: string[];
  data: number[][];
}

export abstract class PoolNetspaceChartData {
  abstract getPoolNetspaceChartData(period: string): PoolNetspaceChart;
}
