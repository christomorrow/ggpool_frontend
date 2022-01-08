import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  NbMediaBreakpointsService, NbMenuService, NbSidebarService, NbThemeService,
  NbSearchService,
} from '@nebular/theme';

import { UserData } from '../../../@core/data/users';
import { LayoutService } from '../../../@core/utils';
import { map, takeUntil, filter } from 'rxjs/operators';
import { Subject, combineLatest, BehaviorSubject } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';

import { NoticeBoxComponent } from '../notice-box/notice-box.component';
import { GGPoolApiService } from '../../../@core/service/ggpool-api.service';
import { GlobalInfo, Notice } from '../../../@core/data/ggpool-api-types';
import { BaseComponent } from '../../../@core/base/base.component';

@Component({
  selector: 'ngx-header',
  styleUrls: ['./header.component.scss'],
  templateUrl: './header.component.html',
})
export class HeaderComponent extends BaseComponent implements OnInit, OnDestroy {

  private destroy$: Subject<void> = new Subject<void>();
  userPictureOnly: boolean = false;
  user: any;

  themes = [
    {
      value: 'default',
      name: 'Light',
    },
    {
      value: 'dark',
      name: 'Dark',
    },
    {
      value: 'cosmic',
      name: 'Cosmic',
    },
    {
      value: 'corporate',
      name: 'Corporate',
    },
  ];

  items = [
    {
      title: 'Home',
      link: '/',
      icon: 'home-outline',
    },
    {
      title: 'Leaderboard',
      link: '/leaderboard',
      icon: 'award-outline',
    },
    {
      title: 'Statistics',
      link: '/statistics',
      icon: 'bar-chart-outline',
    },
  ];

  currentTheme = 'default';

  userMenu = [ { title: 'Profile' }, { title: 'Log out' } ];

  static refreshInterval = new BehaviorSubject(60 * 1000);
  globalInfoSub;
  coinPriceSub;
  private lastRouteUrl: string = '';
  coinPrices: any = {};

  @ViewChild(NoticeBoxComponent) noticeBox: NoticeBoxComponent;

  constructor(private sidebarService: NbSidebarService,
              private menuService: NbMenuService,
              private themeService: NbThemeService,
              private userService: UserData,
              private layoutService: LayoutService,
              private breakpointService: NbMediaBreakpointsService,
              private apiService: GGPoolApiService,
              private router: Router,
              private searchService: NbSearchService) {
    super();
  }

  ngOnInit() {
    this.currentTheme = this.themeService.currentTheme;

    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe((users: any) => this.user = users.nick);

    const { xl } = this.breakpointService.getBreakpointsMap();
    this.themeService.onMediaQueryChange()
      .pipe(
        map(([, currentBreakpoint]) => currentBreakpoint.width < xl),
        takeUntil(this.destroy$),
      )
      .subscribe((isLessThanXl: boolean) => this.userPictureOnly = isLessThanXl);

    this.themeService.onThemeChange()
      .pipe(
        map(({ name }) => name),
        takeUntil(this.destroy$),
      )
      .subscribe(themeName => this.currentTheme = themeName);

    // Load notices if any for current route URL.
    const globalInfo = this.apiService.getGlobalInfo();
    const routerNav = this.router.events.pipe(filter(event => event instanceof NavigationEnd));
    this.globalInfoSub = combineLatest([globalInfo, routerNav]).subscribe(([info, nav]) => {
        if (this.router.url === this.lastRouteUrl || !info.notices) {
          return;
        }
        this.lastRouteUrl = this.router.url;
        let hasNotice = false;
        info.notices.forEach((notice: Notice) => {
          if (notice.enable && notice.page === this.router.url) {
            this.noticeBox.display(notice.title, notice.message);
            hasNotice = true;
          }
        });
        if (!hasNotice) {
          this.noticeBox.hide();
        }
      });
    this.searchService.onSearchSubmit()
      .subscribe((data: any) => {
        this.router.navigateByUrl('/farmer/' + data.term.replace(/^(0x)/, ''));
      });

    this.coinPriceSub = globalInfo.subscribe((info: GlobalInfo) => {
      this.coinPrices.btcPrice = info.btc_price;
      if (info.coin_prices) {
        this.coinPrices.xchPrice = info.coin_prices[info.coin_prices.length - 1].price;
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    super.ngOnDestroy();
  }

  changeTheme(themeName: string) {
    this.themeService.changeTheme(themeName);
  }

  toggleSidebar(): boolean {
    this.sidebarService.toggle(true, 'menu-sidebar');
    this.layoutService.changeLayoutSize();

    return false;
  }

  navigateHome() {
    this.menuService.navigateHome();
    return false;
  }

  refreshIntervalChange(value) {
    HeaderComponent.refreshInterval.next(Number(value) * 60 * 1000);
  }

  static getRefreshInterval() {
    return HeaderComponent.refreshInterval;
  }
}
