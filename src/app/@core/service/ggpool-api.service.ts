import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, PartialObserver } from 'rxjs';
import { map } from 'rxjs/operators';

import { GGPoolApiFetch, GlobalInfo, PoolInfo, FarmerInfo, FarmedBlock, Leaderboard, Leader } from '../data/ggpool-api-types';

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
}
