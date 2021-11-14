import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, PartialObserver } from 'rxjs';
import { map } from 'rxjs/operators';

import {
  GGPoolApiFetch, GlobalInfo, PoolInfo, FarmerInfo, FarmedBlock, Leaderboard, Leader, Netspace,
} from '../data/ggpool-api-types';

export class GGPoolApiEndpoint {
  static readonly globalInfo: string = 'api/global_info';
  static readonly poolInfo: string = 'api/pool_info';
  static readonly farmerInfo: string = 'api/farmer_info';
  static readonly leaderboard: string = 'api/leaderboard';
}

@Injectable()
export class GGPoolApiService implements GGPoolApiFetch {

  constructor(private http: HttpClient) {}

  /*
   * Primary endpoints
   */

  getGlobalInfo(): Observable<GlobalInfo> {
    return this.http.get<GlobalInfo>(GGPoolApiEndpoint.globalInfo);
  }

  getPoolInfo(): Observable<PoolInfo> {
    return this.http.get<PoolInfo>(GGPoolApiEndpoint.poolInfo);
  }

  getFarmerInfo(): Observable<FarmerInfo> {
    return this.http.get<FarmerInfo>(GGPoolApiEndpoint.farmerInfo);
  }

  getLeaderboard(): Observable<Leaderboard> {
    return this.http.get<Leaderboard>(GGPoolApiEndpoint.leaderboard);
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
}
