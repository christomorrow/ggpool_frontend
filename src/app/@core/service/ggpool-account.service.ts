import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

import { BaseComponent } from '../base/base.component';
import { GGPoolApiService } from './ggpool-api.service';
import { AccountInfo } from '../data/ggpool-api-types';

@Injectable()
export class GGPoolAccountService extends BaseComponent {

  registered: boolean = false;
  accountInfo: AccountInfo = null;
  accountInfoSub;

  constructor(private apiService: GGPoolApiService) {
    super();

    this.accountInfoSub = this.apiService.getAccountInfo()
      .subscribe((accountInfo: AccountInfo) => {
        this.accountInfo = accountInfo;
        this.registered = this.isRegistered() ? true : false;
      });
  }

  reload(): void {
    this.apiService.getAccountInfo();
  }

  isRegistered(): boolean {
    return this.accountInfo != null && this.accountInfo.email !== '';
  }

  logout(): void {
    this.apiService.logout().pipe(take(1)).subscribe();
    this.accountInfo = null;
  }
}
