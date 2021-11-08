import { forwardRef } from '@angular/core';

export interface GGChart {
  chartLabel: string[];
  data: number[][];
}

export abstract class GGChartData {
  abstract getGGChartData(period: string): GGChart;
}

export function provideGGChartData
  (component: any) {
    return {
      provide: GGChartData,
      useExisting: forwardRef(() => component),
    };
  }
