import { Injectable, isDevMode } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { map } from 'rxjs/operators';

import {
  GGPoolApiFetch, GlobalInfo, PoolInfo, FarmerInfo, FarmedBlock, Leaderboard, Leader, Netspace,
  TotalFarmedBlock, BlockReward, Harvester, PlotSize, Partial, FoundBlock, Payout,
} from '../data/ggpool-api-types';

export class GGPoolApiEndpoint {
  static readonly globalInfo: string = 'api/global_info';
  static readonly poolInfo: string = 'api/pool_info';
  static readonly farmerInfo: string = 'api/farmer_info';
  static readonly leaderboard: string = 'api/leaderboard';
}

@Injectable()
export class GGPoolApiService implements GGPoolApiFetch {

  globalInfo: Observable<GlobalInfo>;
  poolInfo: Observable<PoolInfo>;
  farmerInfo: Observable<FarmerInfo>;
  leaderboard: Observable<Leaderboard>;
  apiServerAddress: string = '';

  constructor(private http: HttpClient) {
    if (isDevMode()) {
        this.apiServerAddress = 'http://localhost:8080/';
    }
  }

  /*
   * Primary endpoints
   */

  getGlobalInfo(): Observable<GlobalInfo> {
    if (!this.globalInfo) {
      this.globalInfo = this.http.get<GlobalInfo>(this.apiServerAddress + GGPoolApiEndpoint.globalInfo)
        .pipe(shareReplay(1));
    }
    return this.globalInfo;
  }

  getPoolInfo(): Observable<PoolInfo> {
    if (!this.poolInfo) {
      this.poolInfo = this.http.get<PoolInfo>(this.apiServerAddress + GGPoolApiEndpoint.poolInfo)
        .pipe(shareReplay(1));
    }
    return this.poolInfo;
  }

  getFarmerInfo(queryParams): Observable<FarmerInfo> {
    if (!this.farmerInfo) {
      this.farmerInfo = this.http.get<FarmerInfo>(
            this.apiServerAddress + GGPoolApiEndpoint.farmerInfo, { params: queryParams })
        .pipe(shareReplay(1));
    }
    return this.farmerInfo;
  }

  getLeaderboard(): Observable<Leaderboard> {
    if (!this.leaderboard) {
      this.leaderboard = this.http.get<Leaderboard>(this.apiServerAddress + GGPoolApiEndpoint.leaderboard)
        .pipe(shareReplay(1));
    }
    return this.leaderboard;
  }

  /*
   * Auxillary functions to extract specific data from primary endpoints.
   */

  getRecentlyFarmedTable(): Observable<FarmedBlock[]> {
    return this.getPoolInfo()
      .pipe(
        map((poolInfo: PoolInfo) => poolInfo.farmed_blocks),
      );
  }

  getLeaderboardTable(): Observable<Leader[]> {
    return this.getLeaderboard()
      .pipe(
        map((leaderboard: Leaderboard) => {
          return leaderboard.leaders.map((row, index) => {
            row.rank = index + 1;
            return row;
          });
        }),
      );
  }

  getPoolNetspaceChart(): Observable<Netspace[]> {
    return this.getPoolInfo()
      .pipe(
        map((poolInfo: PoolInfo) => poolInfo.pool_netspaces),
      );
  }

  getBlocksFarmedChart(): Observable<TotalFarmedBlock[]> {
    return this.getPoolInfo()
      .pipe(
        map((poolInfo: PoolInfo) => poolInfo.total_farmed_blocks),
      );
  }

  getRewardsTable(queryParams): Observable<BlockReward[]> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.block_rewards),
      );
  }

  getAggregateSpaceChart(queryParams): Observable<{
                                                    [timeSlot: string]: {
                                                      [spaceType: string]: number,
                                                    },
                                                  }> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => {

          /*
	   * Transform data into format:
	   * {                            # 144 (24 hours * 6 (10-minutes)) time slots
	   *     "21:00": {
	   *         "estSpace": 123,     # Sum of all harvesters for slot
	   *         "estAvgSpace": 133,  # Sum of all harvesters for slot
	   *     },
	   *     "21:10": {...},
	   *     "21:20": {...},
	   *     ...,
	   *     "20:50": {...},
	   * }
	   */

          const estSpaceKey = 'estSpace';
          const estAvgSpaceKey = 'estAvgSpace';

          // This will container the aggregate data for each time slot
          const spaceChartData = {};

          // Generate 10 minute slots for one day as dictionary keys
          for (let hour: number = 0; hour < 24; hour++) {
            for (let min: number = 0; min < 60; min += 10) {

              const hourStr: string = hour.toString().padStart(2, '0');
              const minStr: string = min.toString().padStart(2, '0');
              const timeStr: string = `${hourStr}:${minStr}`;

              spaceChartData[timeStr] = {};
              spaceChartData[timeStr][estSpaceKey] = 0;
              spaceChartData[timeStr][estAvgSpaceKey] = 0;
            }
          }

          // 1. Combine all harvester plot sizes into one list
          let combinedPlotSizeList: PlotSize[] = [];

          farmerInfo.harvesters.forEach((harvester: Harvester) => {
            combinedPlotSizeList = combinedPlotSizeList.concat(harvester.plot_sizes);
          });

          // 2. Separate out the aggregate data into a 10 minute time slot
          let slottedPlotSizeList: { [timeSlot: string]: PlotSize[] };

          slottedPlotSizeList = combinedPlotSizeList.reduce((accumulator,
                                                             plotSize: PlotSize) => {
            const dataDate: Date = new Date(plotSize.date);
            const bucketHour: number = dataDate.getHours();
            const bucketMin: number = dataDate.getMinutes();
            const bucketHourStr: string = bucketHour.toString().padStart(2, '0');
            const bucketMinStr: string = (Math.floor(bucketMin / 10) * 10)
                                              .toString()
                                              .padStart(2, '0');

            const bucketTimeStr = `${bucketHourStr}:${bucketMinStr}`;

            if (bucketTimeStr in accumulator) {
              accumulator[bucketTimeStr].push(plotSize);
            } else {
              accumulator[bucketTimeStr] = [plotSize];
            }
            return accumulator;
          }, {});

          // 3. Sum up the values for each slot and insert it into the final structure
          for (const [timeSlot, plotSizeList] of Object.entries(slottedPlotSizeList)) {
            let estSpace = 0;
            let estAvgSpace = 0;

            plotSizeList.forEach((plotSize: PlotSize) => {
              estSpace += plotSize.size;
              estAvgSpace += plotSize.average;
            });
            spaceChartData[timeSlot][estSpaceKey] = estSpace;
            spaceChartData[timeSlot][estAvgSpaceKey] = estAvgSpace;
          }
          return spaceChartData;
        }),
      );
  }

  getAggregatePointChart(queryParams): Observable<Partial[]> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => {
          let partials: Partial[] = [];

          // Aggregate partials from each harvester into one list
          farmerInfo.harvesters.forEach((harvester: Harvester) => {
            partials = partials.concat(harvester.partials);
          });

          // Change date field into Date object
          partials.forEach((partial: Partial) => {
            partial.date = new Date(partial.date);
          });

          return partials;
        }),
      );
  }

  getFoundBlocksTable(queryParams): Observable<FoundBlock[]> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.found_blocks),
      );
  }

  getPayoutsTable(queryParams): Observable<Payout[]> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.payouts),
      );
  }
}
