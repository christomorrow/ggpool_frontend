import { Observable } from 'rxjs';

/*
 * Endpoint: /api/global_info
 */

export interface GlobalInfo {
  global_netspace: number;
  coin_prices: CoinPrice[];
  btc_price: number;
}

export interface CoinPrice {
  date: string;
  price: number;
}

/*
 * Endpoint: /api/pool_info
 */

export interface PoolInfo {
  pool_point: number;
  farmer_online: number;
  estimate_win_time: number;
  block_farmed_day: number;
  block_farmed_month: number;
  coin_per_tib: number;
  total_farmed_blocks: TotalFarmedBlock[];
  pool_netspaces: Netspace[];
  farmed_blocks: FarmedBlock[];
}

export interface TotalFarmedBlock {
  date: string;
  block: number;
}

export interface Netspace {
  date: string;
  size: number;
  region: string;
}

export interface FarmedBlock {
  block: string;
  coin_hash: string;
  farmer_id: string;
  luck: string;
  elapsed: string;
  amount: number;
}

/*
 * Endpoint: /api/leaderboard
 */

export interface Leaderboard {
  leaders: Leader[];
}

export interface Leader {
  rank: number;  // This is generated on the client side as index + 1
  launcher_id: string;
  size: number;
  points: number;
  joined: string;
}

/*
 * Endpoint: /api/farmer_info
 */

export interface FarmerInfo {
  launchder_id: string;
  points: number;
  difficulty: number;
  is_pool_member: number;
  xch: number;
  discount: number;
  timestamp: string;
  total_paid_xch: number;
  block_found: number;
  block_rewards: BlockReward[];
  day_earning_xch: number;
  share_percent: number;
  shares: Share[];
  partials: Partial[];
  payouts: Payout[];

  // TODO: Commenting out for now until we know for this this will be here.
  // plot_sizes: PlotSize[];
  // num_harvester: number;
}

export interface Fees {
  rank: number;
  tenure: number;
}

export interface PlotSize {
  date: string;
  size: number;
  average: number;
}

export interface Share {
  point: number;
  share: number;
}

export interface BlockReward {
  block: number;
  date: string;
  reward: number;
  share: number;
  fee: number;
}

export interface BlockFound {
  block: number;
  date: string;
  hash: string;
}

export interface Partial {
  date: string;
  point: string;
  valid: boolean;
}

export interface Payout {
  date: string;
  status: string;
  coin_id: string;
  block: number;
  duration: number;
  amount: number;
}

export abstract class GGPoolApiFetch {
  abstract getGlobalInfo(): Observable<GlobalInfo>;
  abstract getPoolInfo(): Observable<PoolInfo>;
  abstract getFarmerInfo(): Observable<FarmerInfo>;
  abstract getLeaderboard(): Observable<Leaderboard>;
}
