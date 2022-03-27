import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  NbMediaBreakpointsService, NbMenuService, NbSidebarService, NbThemeService,
  NbSearchService, NbDialogService, NbDialogRef,
} from '@nebular/theme';

import { UserData } from '../../../@core/data/users';
import { LayoutService } from '../../../@core/utils';
import { map, takeUntil, filter } from 'rxjs/operators';
import { Subject, combineLatest, BehaviorSubject } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';

import { NoticeBoxComponent } from '../notice-box/notice-box.component';
import { ToastComponent } from '../toast/toast.component';
import { GGPoolAccountService } from '../../../@core/service/ggpool-account.service';
import { GGPoolApiService } from '../../../@core/service/ggpool-api.service';
import { GlobalInfo, Notice } from '../../../@core/data/ggpool-api-types';
import { AccountInfo } from '../../../@core/data/ggpool-api-account-types';
import { BaseComponent } from '../../../@core/base/base.component';
import { AccountRegisterComponent } from '../../../account/register/account-register.component';
import { AccountLoginComponent } from '../../../account/login/account-login.component';
import { AccountSettingsComponent } from '../../../account/settings/account-settings.component';

@Component({
  selector: 'ngx-header',
  styleUrls: ['./header.component.scss'],
  templateUrl: './header.component.html',
})
export class HeaderComponent extends BaseComponent implements OnInit, OnDestroy {

  private destroy$: Subject<void> = new Subject<void>();
  userPictureOnly: boolean = true;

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

  registeredUserMenu = [ { title: 'My farm'}, { title: 'Settings' }, { title: 'Log out' } ];
  unregisteredUserMenu = [ { title: 'Register' }, ...this.registeredUserMenu ];

  static refreshInterval = new BehaviorSubject(60 * 1000);
  accountMenuClickSub;
  globalInfoSub;
  coinPriceSub;
  private lastRouteUrl: string = '';
  coinPrices: any = {};
  accountInfo: AccountInfo;

  @ViewChild(NoticeBoxComponent) noticeBox: NoticeBoxComponent;
  @ViewChild(ToastComponent) toast: ToastComponent;

  constructor(private sidebarService: NbSidebarService,
              private menuService: NbMenuService,
              private themeService: NbThemeService,
              private breakpointService: NbMediaBreakpointsService,
              private apiService: GGPoolApiService,
              private router: Router,
              private searchService: NbSearchService,
              private dialogService: NbDialogService,
              public accountService: GGPoolAccountService) {
    super();
  }

  ngOnInit() {
    this.currentTheme = this.themeService.currentTheme;

    /* TODO: Maybe use this in the future. If not, delete it.
     * Comment this out for now since we want to show a logged in icon at the
     * top right. This is left here for reference in case we need to use these
     * media breakpoints.

    const { xl } = this.breakpointService.getBreakpointsMap();
    this.themeService.onMediaQueryChange()
      .pipe(
        map(([, currentBreakpoint]) => currentBreakpoint.width < xl),
        takeUntil(this.destroy$),
      )
      .subscribe((isLessThanXl: boolean) => this.userPictureOnly = isLessThanXl);

    */

    this.themeService.onThemeChange()
      .pipe(
        map(({ name }) => name),
        takeUntil(this.destroy$),
      )
      .subscribe(themeName => this.currentTheme = themeName);

    this.accountMenuClickSub = this.menuService.onItemClick().subscribe((event) => {
      if (event.item.title === 'My farm') {
        const launcher_id = this.accountService.accountInfo.launcher_id;
        // This make sure if we're on a different farmer page, it will actually navigate to our farm.
        this.router.navigateByUrl('/', {skipLocationChange: true}).then(() =>
        this.router.navigate(['/farmer/' + launcher_id]));
      } else if (event.item.title === 'Settings') {
        this.dialogService.open(AccountSettingsComponent, {closeOnBackdropClick: false});
      } else if (event.item.title === 'Log out') {
        this.accountService.logout();
      } else if (event.item.title === 'Register') {
        this.dialogService.open(AccountRegisterComponent, {closeOnBackdropClick: false});
      }
    });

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

    this.apiService.toastMessage.subscribe(
        value => {
          this.toast.show(value.message, value.status);
        },
    );
  }

  openLoginDialog() {
    this.dialogService.open(AccountLoginComponent, {closeOnBackdropClick: false});
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    super.ngOnDestroy();
  }

  changeTheme(themeName: string) {
    this.themeService.changeTheme(themeName);
  }

  refreshIntervalChange(value) {
    HeaderComponent.refreshInterval.next(Number(value) * 60 * 1000);
  }

  static getRefreshInterval() {
    return HeaderComponent.refreshInterval;
  }
}
