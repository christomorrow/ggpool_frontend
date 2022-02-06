import { Component } from '@angular/core';
import { NbDialogRef, NbDialogService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';

import { BaseComponent } from '../../@core/base/base.component';
import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { GGPoolAccountService } from '../../@core/service/ggpool-account.service';
import { AccountInfo } from '../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-account-register', // This can be anything or removed
  styleUrls: ['./account-register.component.scss'],
  templateUrl: './account-register.component.html',
})
export class AccountRegisterComponent extends BaseComponent {

  registrationForm: any = {
    username: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
  };
  // 0=unsubmitted, 1=success, -1=fail
  submitSuccess: boolean = false;
  errorMessage: string = '';

  constructor(private apiService: GGPoolApiService,
              private accountService: GGPoolAccountService,
              private dialogService: NbDialogService,
              protected dialogRef: NbDialogRef<AccountRegisterComponent>) {
    super();
  }

  register(): void {
    const form: FormData = new FormData();

    form.append('username', this.registrationForm.username);
    form.append('password', this.registrationForm.password);
    form.append('confirmPassword', this.registrationForm.confirmPassword);

    this.apiService.register(form)
      .subscribe(successResp => {
        this.submitSuccess = true;
        this.accountService.reloadAccountInfo();
        this.closeModal();
      }, errorResp => {
        if (errorResp.error !== '') {
          this.errorMessage = errorResp.error;
        } else {
          this.errorMessage = 'Failed to register!';
        }
      });
  }

  closeModal(): void {
    this.dialogRef.close();
  }
}
