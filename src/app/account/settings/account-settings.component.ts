import { Component } from '@angular/core';
import { NbDialogService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';

import { AccountInfo } from '../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { GGPoolAccountService } from '../../@core/service/ggpool-account.service';

import { BaseComponent } from '../../@core/base/base.component';
import { AccountResetPasswordComponent } from '../reset-password/account-reset-password.component';

@Component({
  selector: 'ngx-account-settings', // This can be anything or removed
  styleUrls: ['./account-settings.component.scss'],
  templateUrl: './account-settings.component.html',
})
export class AccountSettingsComponent extends BaseComponent {

  loginForm: any = {
    username: '',
    password: '',
    rememberMe: false,
  };
  // 0=unsubmitted, 1=success, -1=fail
  submitSuccess: boolean = false;
  errorMessage: string = '';

  constructor(private apiService: GGPoolApiService,
              private accountService: GGPoolAccountService,
              private dialogService: NbDialogService) {
    super();
  }

  login(): void {
    const form: FormData = new FormData();

    form.append('username', this.loginForm.username);
    form.append('password', this.loginForm.password);
    form.append('rememberMe', this.loginForm.rememberMe);

    this.apiService.login(form)
      .subscribe(successResp => {
        this.submitSuccess = true;
        this.accountService.reloadAccountInfo();
      }, errorResp => {
        if (errorResp.error !== '') {
          this.errorMessage = errorResp.error;
        } else {
          this.errorMessage = 'Failed to login!';
        }
      });
  }

  openResetPasswordDialog(): void {
    this.dialogService.open(AccountResetPasswordComponent);
  }
}
