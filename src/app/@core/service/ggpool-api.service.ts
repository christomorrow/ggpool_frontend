import { Injectable, isDevMode } from '@angular/core';
import { Params } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, combineLatest, interval, EMPTY , Subject} from 'rxjs';
import { shareReplay, switchMap, startWith, map, catchError } from 'rxjs/operators';
import { HeaderComponent } from '../../@theme/components/header/header.component';
import { NbComponentStatus } from '@nebular/theme';

import {
  GGPoolApi, GlobalInfo, PoolInfo, FarmerInfo, FarmedBlock, Leaderboard, Leader, Netspace,
  TotalFarmedBlock, BlockReward, Harvester, PlotSize, Partial, FoundBlock, Payout, Discount,
} from '../data/ggpool-api-types';
import { AccountInfo } from '../data/ggpool-api-account-types';

import { Utils } from '../utils/utils';

export class GGPoolApiEndpoint {
  static readonly register: string = 'api/register';
  static readonly resetPassword: string = 'api/reset_password';
  static readonly login: string = 'api/login';
  static readonly logout: string = 'api/logout';
  static readonly accountInfo: string = 'api/account_info';
  static readonly downloadPayoutCSV: string = 'api/download_payout_csv';
  static readonly globalInfo: string = 'api/global_info';
  static readonly poolInfo: string = 'api/pool_info';
  static readonly farmerInfo: string = 'api/farmer_info';
  static readonly leaderboard: string = 'api/leaderboard';
}

class ToastMessage {
  message: string;
  status: NbComponentStatus;
  constructor(message: string, status: NbComponentStatus) {
    this.message = message;
    this.status = status;
  }
}

@Injectable()
export class GGPoolApiService implements GGPoolApi {

  public accountInfo: Observable<AccountInfo>;
  globalInfo: Observable<GlobalInfo>;
  poolInfo: Observable<PoolInfo>;
  farmerInfo: { [key: string]: Observable<FarmerInfo> } = {};
  leaderboard: Observable<Leaderboard>;
  apiServerAddress: string = '';
  requestOptions = {};
  toastMessage: Subject<ToastMessage> = new Subject<ToastMessage>();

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
  public accountInfoSub = new BehaviorSubject<void>(undefined);

  constructor(private http: HttpClient) {
    if (isDevMode()) {
        // this.apiServerAddress = 'https://ggpool.org/';
        // For local dev api_server, make sure to use localhost for CORS and cookies to work.
        this.apiServerAddress = 'http://localhost:8080/';
        this.requestOptions = { withCredentials: true };
    }
  }

  showToast(message: string, status: NbComponentStatus) {
    this.toastMessage.next(new ToastMessage(message, status));
  }

  /*
   * Primary authentication and private account_info endpoints
   */

  postRegister(form: FormData): Observable<Object> {
    return this.http.post<Object>(
        this.apiServerAddress + GGPoolApiEndpoint.register, form, this.requestOptions);
  }

  postResetPassword(form: FormData): Observable<Object> {
    return this.http.post<Object>(
        this.apiServerAddress + GGPoolApiEndpoint.resetPassword, form, this.requestOptions);
  }

  postLogin(form: FormData): Observable<Object> {
    return this.http.post<Object>(
        this.apiServerAddress + GGPoolApiEndpoint.login, form, this.requestOptions);
  }

  postLogout(): Observable<Object> {
    return this.http.post<Object>(
        this.apiServerAddress + GGPoolApiEndpoint.logout, null, this.requestOptions);
  }

  putAccountInfo(form: FormData): Observable<AccountInfo> {
    return this.http.put<AccountInfo>(
        this.apiServerAddress + GGPoolApiEndpoint.accountInfo, form, this.requestOptions);
  }

  getAccountInfo(): Observable<AccountInfo> {
    if (!this.accountInfo) {
      this.accountInfo = this.accountInfoSub.pipe(
        switchMap(() => this.http.get<AccountInfo>(
            this.apiServerAddress + GGPoolApiEndpoint.accountInfo, this.requestOptions)
         .pipe(catchError(err => EMPTY ))),
        shareReplay(1),
      );
    }
    return this.accountInfo;
  }

  downloadPayoutCSV(): Observable<Blob> {
    return this.http.get(
        this.apiServerAddress + GGPoolApiEndpoint.downloadPayoutCSV, {
          responseType: 'blob',
          withCredentials: isDevMode(),
        });
  }

  /*
   * Primary data endpoints
   */

  getGlobalInfo(): Observable<GlobalInfo> {
    if (!this.globalInfo) {
      this.globalInfo = combineLatest(this.autoRefresh, this.refreshToken).pipe(
        switchMap(() => this.http.get<GlobalInfo>(this.apiServerAddress + GGPoolApiEndpoint.globalInfo)
         .pipe(catchError(err => EMPTY ))),
        shareReplay(1),
      );
    }
    return this.globalInfo;
  }

  getPoolInfo(): Observable<PoolInfo> {
    if (!this.poolInfo) {
      this.poolInfo = combineLatest(this.autoRefresh, this.refreshToken).pipe(
        switchMap(() => this.http.get<PoolInfo>(this.apiServerAddress + GGPoolApiEndpoint.poolInfo)
         .pipe(catchError(err => EMPTY ))),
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
            { params: { launcher_id: queryParams['launcher_id'] } })
         .pipe(catchError(err => EMPTY ))),
        shareReplay(1),
      );
    }
    return this.farmerInfo[launcherId];
  }

  getLeaderboard(): Observable<Leaderboard> {
    if (!this.leaderboard) {
      this.leaderboard = combineLatest(this.autoRefresh, this.refreshToken).pipe(
        switchMap(() => this.http.get<Leaderboard>(this.apiServerAddress + GGPoolApiEndpoint.leaderboard)
         .pipe(catchError(err => EMPTY ))),
        shareReplay(1),
      );
    }
    return this.leaderboard;
  }

  /*
   * Auxillary functions to extract specific data from primary data endpoints.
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

  getAggregateSpaceChart(queryParams): Observable<Map<any, any>> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => {
          // Transform data into expected objects for createTimeBuckets().
          const spaceData = [];
          farmerInfo.harvesters.forEach((harvester: Harvester) => {
            harvester.plot_sizes.forEach((plot: PlotSize) => {
              spaceData.push(plot);
            });
          });
          return Utils.createTimeBuckets(
            {
              'estSpace': spaceData,
            },
            'size',
            true,
          );
        }),
      );
  }

  getAggregatePointsChart(queryParams): Observable<Map<any, any>> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => {
          let combinedPartialList: Partial[] = [];
          farmerInfo.harvesters.forEach((harvester: Harvester) => {
            combinedPartialList = combinedPartialList.concat(harvester.partials);
          });

          const validPoints: Partial[] = [];
          const pendingPoints: Partial[] = [];
          const invalidPoints: Partial[] = [];
          combinedPartialList.forEach((partial: Partial) => {
            if (partial.valid === 1) {
              validPoints.push(partial);
            } else if (partial.valid === 0) {
              pendingPoints.push(partial);
            } else if (partial.valid === -1) {
              invalidPoints.push(partial);
            }
          });

          return Utils.createTimeBuckets(
            {
              'validPoints': validPoints,
              'pendingPoints': pendingPoints,
              'invalidPoints': invalidPoints,
            },
            'point',
            true,
          );
        }),
      );
  }

  getHarvesterTable(queryParams): Observable<Harvester[]> {
    return this.getFarmerInfo(queryParams)
      .pipe(
        map((farmerInfo: FarmerInfo) => {
          farmerInfo.harvesters.forEach((harvester: Harvester) => {
            if (harvester.alias === '') {
              harvester.alias = harvester.harvester_id.substr(0, 8);
            }
          });
          farmerInfo.harvesters.sort((a, b) => a.alias.localeCompare(b.alias));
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
