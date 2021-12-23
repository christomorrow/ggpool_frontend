import { Injectable, isDevMode } from '@angular/core';
import { Params } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, combineLatest, interval } from 'rxjs';
import { shareReplay, switchMap, startWith, map } from 'rxjs/operators';
import { HeaderComponent } from '../../@theme/components/header/header.component';

import {
  GGPoolApiFetch, GlobalInfo, PoolInfo, FarmerInfo, FarmedBlock, Leaderboard, Leader, Netspace,
  TotalFarmedBlock, BlockReward, Harvester, PlotSize, Partial, FoundBlock, Payout, Discount,
} from '../data/ggpool-api-types';
import { Utils } from '../utils/utils';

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
  farmerInfo: { [key: string]: Observable<FarmerInfo> } = {};
  leaderboard: Observable<Leaderboard>;
  apiServerAddress: string = '';

  /*
  * This meets our following requirements:
  * 1. Http request is made once for multiple subscribers.
  * 2. Observable only emits when Http request succeeds.
  * 3. Request is made periodically based on timer and once initially.
  * 4. Interval can be dynamically changed.
  */
  private readonly autoRefresh = HeaderComponent.getRefreshInterval().pipe(
    switchMap(val => interval(val).pipe(startWith(0))));
  private readonly refreshToken = new BehaviorSubject(undefined);

  constructor(private http: HttpClient) {
    if (isDevMode()) {
        this.apiServerAddress = 'https://ggpool.org/';
        // this.apiServerAddress = 'http://127.0.0.1:8080/';
    }
  }

  /*
   * Primary endpoints
   */

   getGlobalInfo(): Observable<GlobalInfo> {
     if (!this.globalInfo) {
       this.globalInfo = combineLatest(this.autoRefresh, this.refreshToken).pipe(
         switchMap(() => this.http.get<GlobalInfo>(this.apiServerAddress + GGPoolApiEndpoint.globalInfo)),
         shareReplay(1),
       );
     }
     return this.globalInfo;
   }

   getPoolInfo(): Observable<PoolInfo> {
     if (!this.poolInfo) {
       this.poolInfo = combineLatest(this.autoRefresh, this.refreshToken).pipe(
         switchMap(() => this.http.get<PoolInfo>(this.apiServerAddress + GGPoolApiEndpoint.poolInfo)),
         shareReplay(1),
       );
     }
     return this.poolInfo;
   }

   getFarmerInfo(queryParams): Observable<FarmerInfo> {
     const launcherId = queryParams['launcher_id'];
     if (!(launcherId in this.farmerInfo)) {
       this.farmerInfo[launcherId] = combineLatest(this.autoRefresh, this.refreshToken).pipe(
         switchMap(() => this.http.get<FarmerInfo>(
             this.apiServerAddress + GGPoolApiEndpoint.farmerInfo,
             { params: { launcher_id: queryParams['launcher_id'] } })),
         shareReplay(1),
       );
     }
     return this.farmerInfo[launcherId];
   }

   getLeaderboard(): Observable<Leaderboard> {
     if (!this.leaderboard) {
       this.leaderboard = combineLatest(this.autoRefresh, this.refreshToken).pipe(
         switchMap(() => this.http.get<Leaderboard>(this.apiServerAddress + GGPoolApiEndpoint.leaderboard)),
         shareReplay(1),
       );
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

  getAggregatePointsChart(queryParams): Observable<{
                                                    [timeSlot: string]: {
                                                      [isValid: string]: number,
                                                    },
                                                  }> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => {

          /*
	   * Transform data into format:
	   * {                            # 144 (24 hours * 6 (10-minutes)) time slots
	   *     "21:00": {
	   *         "validPoints": 123,     # Sum of all harvesters for slot
	   *         "invalidPoints": 133,   # Sum of all harvesters for slot
	   *     },
	   *     "21:10": {...},
	   *     "21:20": {...},
	   *     ...,
	   *     "20:50": {...},
	   * }
	   */

          const validPointsKey = 'validPoints';
          const invalidPointsKey = 'invalidPoints';

          // This will container the aggregate data for each time slot
          const pointsChartData = {};

          // Generate 10 minute slots for one day as dictionary keys
          for (let hour: number = 0; hour < 24; hour++) {
            for (let min: number = 0; min < 60; min += 10) {

              const hourStr: string = hour.toString().padStart(2, '0');
              const minStr: string = min.toString().padStart(2, '0');
              const timeStr: string = `${hourStr}:${minStr}`;

              pointsChartData[timeStr] = {};
              pointsChartData[timeStr][validPointsKey] = 0;
              pointsChartData[timeStr][invalidPointsKey] = 0;
            }
          }

          // 1. Combine all harvester partials into one list
          let combinedPartialList: Partial[] = [];

          farmerInfo.harvesters.forEach((harvester: Harvester) => {
            combinedPartialList = combinedPartialList.concat(harvester.partials);
          });

          // 2. Separate out the aggregate data into a 10 minute time slot
          let slottedPartialList: { [timeSlot: string]: Partial[] };

          slottedPartialList = combinedPartialList.reduce((accumulator,
                                                           partial: Partial) => {
            const dataDate: Date = new Date(partial.date);
            const bucketHour: number = dataDate.getHours();
            const bucketMin: number = dataDate.getMinutes();
            const bucketHourStr: string = bucketHour.toString().padStart(2, '0');
            const bucketMinStr: string = (Math.floor(bucketMin / 10) * 10)
                                              .toString()
                                              .padStart(2, '0');

            const bucketTimeStr = `${bucketHourStr}:${bucketMinStr}`;

            if (bucketTimeStr in accumulator) {
              accumulator[bucketTimeStr].push(partial);
            } else {
              accumulator[bucketTimeStr] = [partial];
            }
            return accumulator;
          }, {});

          // 3. Sum up the values for each slot and insert it into the final structure
          for (const [timeSlot, partialList] of Object.entries(slottedPartialList)) {
            let validPoints: number = 0;
            let invalidPoints = 0;

            partialList.forEach((partial: Partial) => {
              if (partial.valid) {
                validPoints += partial.point;
              } else {
                invalidPoints += partial.point;
              }
            });

            pointsChartData[timeSlot][validPointsKey] = validPoints;
            pointsChartData[timeSlot][invalidPointsKey] = invalidPoints;
          }

          return pointsChartData;
        }),
      );
  }

  getHarvesterTable(queryParams): Observable<Harvester[]> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => {
          farmerInfo.harvesters.forEach((harvester: Harvester) => {
            const partialCount = harvester.valid_partial + harvester.invalid_partial;
            const validPartialPercent = harvester.valid_partial / partialCount;
            const validPartialPercentStr = (validPartialPercent * 100).toFixed(1) + '%';

            harvester.partial_percent = `${harvester.valid_partial}/${partialCount} (${validPartialPercentStr})`;

            if (harvester.alias === '') {
              harvester.alias = harvester.harvester_id.substr(0, 10);
            }
          });

          farmerInfo.harvesters.sort((x, y) => {
            return new Date(x.last_seen).getTime() - new Date(y.last_seen).getTime();
          });

          return farmerInfo.harvesters;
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

  getDiscountInfo(queryParams): Observable<Discount> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.discount),
      );
  }
}
