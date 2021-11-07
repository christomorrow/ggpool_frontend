import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { RecentlyFarmedItem, LeaderboardItem } from '../data/ggpool-api-types';

export class GGPoolApiEndpoint {
  static readonly leaderboard: string = 'api/leaderboard';
  static readonly recentlyFarmed: string = 'api/recently_farmed';
}

@Injectable()
export class GGPoolApiService {

  constructor(private http: HttpClient) {}

  getRecentlyFarmed(): Observable<RecentlyFarmedItem[]> {
    return this.http.get<RecentlyFarmedItem[]>(GGPoolApiEndpoint.recentlyFarmed);
  }

  getLeaderboard(): Observable<LeaderboardItem[]> {
    return this.http.get<LeaderboardItem[]>(GGPoolApiEndpoint.leaderboard)
      .pipe(map((table: LeaderboardItem[]) => table.map((row, index) => {
        row.rank = index + 1;
        return row;
      })));
  }
}
