import { Component } from '@angular/core';
import { NbDialogRef, NbDialogService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';

import { BaseComponent } from '../../@core/base/base.component';
import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { GGPoolAccountService } from '../../@core/service/ggpool-account.service';
import { AccountInfo } from '../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-account-reset-password', // This can be anything or removed
  styleUrls: ['./account-reset-password.component.scss'],
  templateUrl: './account-reset-password.component.html',
})
export class AccountResetPasswordComponent extends BaseComponent {

  resetPasswordForm: any = {
    password: '',
    confirmPassword: '',
  };
  submitSuccess: boolean = false;
  errorMessage: string = '';

  constructor(private apiService: GGPoolApiService,
              private accountService: GGPoolAccountService,
              private dialogService: NbDialogService,
              protected dialogRef: NbDialogRef<AccountResetPasswordComponent>) {
    super();
  }

  resetPassword(): void {
    const form: FormData = new FormData();

    form.append('username', this.resetPasswordForm.username);
    form.append('password', this.resetPasswordForm.password);
    form.append('confirmPassword', this.resetPasswordForm.confirmPassword);

    this.resetPasswordForm = this.apiService.postResetPassword(form)
      .subscribe(successResp => {
        this.submitSuccess = true;
        this.accountService.reloadAccountInfo();
        this.closeModal();
      }, errorResp => {
        if (errorResp.error !== '') {
          this.errorMessage = errorResp.error;
        } else {
          this.errorMessage = 'Failed to reset password!';
        }
      });
  }

  closeModal(): void {
    this.dialogRef.close();
  }
}
