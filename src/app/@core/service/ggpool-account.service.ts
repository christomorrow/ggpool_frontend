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
  registered: boolean = false;
  accountInfo: AccountInfo = null;
  accountInfoSub;

  constructor(private apiService: GGPoolApiService,
              private router: Router) {
    super();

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

  reload(): void {
    this.apiService.getAccountInfo();
  }

  isRegistered(): boolean {
    return this.accountInfo != null && this.accountInfo.email !== '';
  }

  logout(): void {
    this.role.next('guest');
    this.accountInfo = null;
    this.apiService.logout().pipe(take(1)).subscribe().unsubscribe();
  }
}
