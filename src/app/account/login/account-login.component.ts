import { Component } from '@angular/core';
import { NbDialogRef, NbDialogService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';

import { BaseComponent } from '../../@core/base/base.component';
import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { GGPoolAccountService } from '../../@core/service/ggpool-account.service';
import { AccountInfo } from '../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-account-login', // This can be anything or removed
  styleUrls: ['./account-login.component.scss'],
  templateUrl: './account-login.component.html',
})
export class AccountLoginComponent extends BaseComponent {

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
              private dialogService: NbDialogService,
              protected dialogRef: NbDialogRef<AccountLoginComponent>) {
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
        this.closeModal();
      }, errorResp => {
        if (errorResp.error !== '') {
          this.errorMessage = errorResp.error;
        } else {
          this.errorMessage = 'Failed to login!';
        }
      });
  }

  closeModal(): void {
    this.dialogRef.close();
  }
}
