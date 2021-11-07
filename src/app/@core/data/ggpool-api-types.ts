import { Observable } from 'rxjs';

export interface RecentlyFarmedItem {
  block: number;
  coin_hash: string;
  farmer_id: string;
  lucky: string;
  elapsed: string;
  amount: string;
}

export interface LeaderboardItem {
  rank: number;
  launder_id: string;
  size: string;
  points: number;
  joined: string;
}

export interface PoolNetspaceItem {
  date: string;
  size: number;
  region: string;
}

export abstract class GGPoolApiTypes {
  abstract getRecentlyFarmed(): Observable<RecentlyFarmedItem[]>;
  abstract getLeaderboard(): Observable<LeaderboardItem[]>;
  abstract getPoolNetspace(): Observable<PoolNetspaceItem[]>;
}
