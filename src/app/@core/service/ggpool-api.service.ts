import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { map } from 'rxjs/operators';

import {
  GGPoolApiFetch, GlobalInfo, PoolInfo, FarmerInfo, FarmedBlock, Leaderboard, Leader, Netspace,
  TotalFarmedBlock, BlockReward, Partial, FoundBlock, Payout,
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

  getFarmerInfo(): Observable<FarmerInfo> {
    if (!this.farmerInfo) {
      this.farmerInfo = this.http.get<FarmerInfo>(GGPoolApiEndpoint.farmerInfo)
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

  getPoolNetspaceChart(): Observable<{ [region: string]: Netspace[] }> {
    return this.getPoolInfo()
      .pipe(
        map((poolInfo: PoolInfo) => {

          const netspaceByRegion = poolInfo.pool_netspaces.reduce((accumulator, netspace) => {
            if (netspace.region in accumulator) {
              accumulator[netspace.region].push(netspace);
            } else {
              accumulator[netspace.region] = [netspace];
            }
            return accumulator;
          }, {});

          /*
           * We are making an assumption here that each region will have the same amount of data points
           * when we use `lengthPerRegion` below.
           */

          const regionList = Object.keys(netspaceByRegion);
          const lengthPerRegion = netspaceByRegion[regionList[0]].length;
          const globalRegionKey = 'Global';
          const globalRegionData = [];

          netspaceByRegion[globalRegionKey] = globalRegionData;

          for (let i = 0; i < lengthPerRegion; i++) {

            /*
             * We are making an assumption that Netspace entries are sorted by date because we are
             * aggregating from each region by index. We are copying all the fields from the first
	     * region per index, but are aggregating the size for the remaining regions.
             */

            const regionNetspace = netspaceByRegion[regionList[0]];
            const globalNetspaceByDate = { ...regionNetspace[i] };

            regionList.slice(1).forEach((region: string) => {
              globalNetspaceByDate.size += netspaceByRegion[region][i].size;
            });

            globalRegionData.push(globalNetspaceByDate);
          }

          return netspaceByRegion;
        }),
      );
  }

  getBlocksFarmedChart(): Observable<TotalFarmedBlock[]> {
    return this.getPoolInfo()
      .pipe(
        map((poolInfo: PoolInfo) => poolInfo.total_farmed_blocks),
      );
  }

  getRewardsTable(): Observable<BlockReward[]> {
    return this.getFarmerInfo()
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.block_rewards),
      );
  }

  getPartialsChart(): Observable<Partial[]> {
    return this.getFarmerInfo()
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.partials),
      );
  }

  getFoundBlocksTable(): Observable<FoundBlock[]> {
    return this.getFarmerInfo()
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.found_blocks),
      );
  }

  getPayoutsTable(): Observable<Payout[]> {
    return this.getFarmerInfo()
      .pipe(
        map((farmerInfo: FarmerInfo) => farmerInfo.payouts),
      );
  }
}
