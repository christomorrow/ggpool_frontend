import { Observable } from 'rxjs';

/*
 * Endpoint: /api/account_info
 */

export interface AccountInfo {
  launcher_id: string;
  username: string;
  settings: AccountSettings;
}

export interface AccountSettings {
  launcher_alias: string;
  discord_username: string;
  discord_verified: boolean;
  enable_notify: boolean;
}

/*
 * Endpoint: /api/global_info
 */

export interface GlobalInfo {
  global_netspace: string;
  coin_prices: CoinPrice[];
  btc_price: number;
  notices: Notice[];
  weekly_pot: WeeklyPot;
}

export interface Notice {
  page: string;
  title: string;
  message: string;
  type: string;
  enable: boolean;
}

export interface CoinPrice {
  date: Date;
  price: number;
}

export interface WeeklyPot {
  payout_day: string;
  pot_amount: number;
  payout_amount: number;
  min_payout_tib: number;
  num_farmers: number;
  display: boolean;
}

/*
 * Endpoint: /api/pool_info
 */

export interface PoolInfo {
  pool_point: number;
  farmer_online: number;
  estimate_win_time: string;
  coin_per_tib: number;
  pool_netspace: number;
  total_farmed_blocks: TotalFarmedBlock[];
  pool_netspaces: Netspace[];
  farmed_blocks: FarmedBlock[];
}

export interface TotalFarmedBlock {
  date: Date;
  block: number;
}

export interface Netspace {
  date: Date;
  size: { [region: string]: number };
}

export interface FarmedBlock {
  block: string;
  coin_hash: string;
  farmer_id: string;
  luck: string;
  date: Date;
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
  joined: Date;
}

/*
 * Endpoint: /api/farmer_info
 */

export interface FarmerInfo {
  launcher_id: string;
  points: number;
  difficulty: number;
  is_pool_member: number;
  xch: number;
  date: Date;
  total_paid_xch: number;
  num_found_block: number;
  block_rewards: BlockReward[];
  day_earning_xch: number;
  share_percent: number;
  shares: Share[];
  payouts: Payout[];
  plot_size: number;
  found_blocks: FoundBlock[];
  discount: Discount;
  rank: number;
  harvesters: Harvester[];
}

export interface Discount {
  rank: number;
  tenure: number;
  promo: number;
}

export interface PlotSize {
  date: Date;
  size: number;
}

export interface Share {
  point: number;
  share: number;
}

export interface BlockReward {
  block: number;
  date: Date;
  reward: number;
  share: number;
  fee: number;
}

export interface FoundBlock {
  block: number;
  date: Date;
  hash: string;
}

export interface Partial {
  date: Date;
  point: number;
  valid: number;
}

export interface Payout {
  date: Date;
  status: string;
  coin_id: string;
  block: number;
  duration: number;
  amount: number;
  label: string;
}

export interface Harvester {
  harvester_id: string;
  alias: string;
  plot_size: number;
  plot_sizes: PlotSize[];
  valid_partial: number;
  invalid_partial: number;
  last_seen: Date;
  partials: Partial[];

  // TODO: Maybe we should have a separate server/client types where the client
  // can inherit from the server type and then add additional fields.
  // The following fields are generated for client usage only
  partial_percent: string;
  tooltip_content: string;
  // Holds API service observerable used by individual chart to refresh the latest data.
  api_service_observer: any;
}

export abstract class GGPoolApi {
  abstract postRegister(form: FormData): Observable<Object>;
  abstract postResetPassword(form: FormData): Observable<Object>;
  abstract postLogin(form: FormData): Observable<Object>;
  abstract postLogout(): Observable<Object>;
  abstract putAccountInfo(form: FormData): Observable<Object>;
  abstract getAccountInfo(): Observable<AccountInfo>;
  abstract getGlobalInfo(): Observable<GlobalInfo>;
  abstract getPoolInfo(): Observable<PoolInfo>;
  abstract getFarmerInfo(queryParams): Observable<FarmerInfo>;
  abstract getLeaderboard(): Observable<Leaderboard>;
}
