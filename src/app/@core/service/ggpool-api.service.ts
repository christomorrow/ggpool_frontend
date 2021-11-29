import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { map } from 'rxjs/operators';

import {
  GGPoolApiFetch, GlobalInfo, PoolInfo, FarmerInfo, FarmedBlock, Leaderboard, Leader, Netspace,
  TotalFarmedBlock, BlockReward, Harvester, Partial, FoundBlock, Payout,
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

  constructor(private http: HttpClient) {}

  /*
   * Primary endpoints
   */

  getGlobalInfo(): Observable<GlobalInfo> {
    if (!this.globalInfo) {
      this.globalInfo = this.http.get<GlobalInfo>(GGPoolApiEndpoint.globalInfo)
        .pipe(shareReplay(1));
    }
    return this.globalInfo;
  }

  getPoolInfo(): Observable<PoolInfo> {
    if (!this.poolInfo) {
      this.poolInfo = this.http.get<PoolInfo>(GGPoolApiEndpoint.poolInfo)
        .pipe(shareReplay(1));
    }
    return this.poolInfo;
  }

  getFarmerInfo(queryParams): Observable<FarmerInfo> {
    if (!this.farmerInfo) {
      this.farmerInfo = this.http.get<FarmerInfo>(GGPoolApiEndpoint.farmerInfo, { params: queryParams })
        .pipe(shareReplay(1));
    }
    return this.farmerInfo;
  }

  getLeaderboard(): Observable<Leaderboard> {
    if (!this.leaderboard) {
      this.leaderboard = this.http.get<Leaderboard>(GGPoolApiEndpoint.leaderboard)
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

  getPartialsChart(queryParams): Observable<Partial[]> {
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
