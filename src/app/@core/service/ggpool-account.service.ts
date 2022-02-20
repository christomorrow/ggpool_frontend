import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';

import { BaseComponent } from '../base/base.component';
import { GGPoolApiService } from './ggpool-api.service';
import { AccountInfo } from '../data/ggpool-api-types';

@Injectable()
export class GGPoolAccountService extends BaseComponent {

  role: BehaviorSubject<string> = new BehaviorSubject('guest');
  accountInfoSub;
  accountInfo: AccountInfo = null;
  logoutSub;
  registered: boolean = false;

  constructor(private apiService: GGPoolApiService,
              private router: Router) {
    super();
    this.reloadAccountInfo();
  }

  isAuthenticated(): boolean {
    return this.accountInfo != null;
  }

  isRegistered(): boolean {
    return this.isAuthenticated() && this.accountInfo.username !== null && this.accountInfo.username !== '';
  }

  reloadAccountInfo(): void {
    if (this.accountInfoSub != null) {
      this.accountInfoSub.unsubscribe();
    }
    this.accountInfoSub = this.apiService.getAccountInfo()
      .subscribe((accountInfo: AccountInfo) => {
        this.accountInfo = accountInfo;
        this.registered = this.isRegistered() ? true : false;

        if (this.accountInfo) {
          this.role.next('user');
        } else {
          this.role.next('guest');
        }
      });
  }

  logout(): void {
    if (this.logoutSub != null) {
      this.logoutSub.unsubscribe();
    }
    this.role.next('guest');
    this.accountInfo = null;
    this.logoutSub = this.apiService.postLogout().pipe(take(1)).subscribe();
  }
}
