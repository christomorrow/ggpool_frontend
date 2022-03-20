import { Component } from '@angular/core';
import { NbDialogService, NbDialogRef } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';

import { AccountInfo } from '../../@core/data/ggpool-api-account-types';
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

  settingsSub;
  submitSuccess: boolean = false;
  errorMessage: string = '';
  discordUsernameInput: string = '';
  payoutAddressInput: string = '';

  constructor(private apiService: GGPoolApiService,
              private dialogService: NbDialogService,
              protected dialogRef: NbDialogRef<AccountSettingsComponent>,
              public accountService: GGPoolAccountService) {
    super();
    this.accountService.reloadAccountInfo();
    this.discordUsernameInput = this.accountService.accountInfo.setting.discord_username;
    this.payoutAddressInput = this.accountService.accountInfo.setting.payout_address;
  }

  saveSettings(): void {
    if (this.settingsSub != null) {
      this.settingsSub.unsubscribe();
    }

    const form: FormData = new FormData();

    this.accountService.accountInfo.setting.discord_username = this.discordUsernameInput;
    this.accountService.accountInfo.setting.payout_address = this.payoutAddressInput;
    form.append('setting', JSON.stringify(this.accountService.accountInfo.setting));

    this.settingsSub = this.apiService.putAccountInfo(form)
      .subscribe(successResp => {
        this.submitSuccess = true;
        this.accountService.reloadAccountInfo();
        this.close();
      }, errorResp => {
        if (errorResp.error !== '') {
          this.errorMessage = errorResp.error;
        } else {
          this.errorMessage = 'Failed to save settings!';
        }
      });
  }

  openResetPasswordDialog(): void {
    this.close();
    this.dialogService.open(AccountResetPasswordComponent, {closeOnBackdropClick: false});
  }

  close(): void {
    this.dialogRef.close();
  }

  hideDiscordVerifiedIcon() {
    return !(this.accountService.accountInfo.discord_verified &&
            this.discordUsernameInput &&
            this.accountService.accountInfo.setting.discord_username === this.discordUsernameInput);
  }

  hideDiscordNotVerifiedIcon() {
    return ((this.accountService.accountInfo.discord_verified &&
            this.accountService.accountInfo.setting.discord_username === this.discordUsernameInput) ||
            this.discordUsernameInput.length === 0);
  }

  hidePayoutAddressVerifiedIcon() {
    return !(this.accountService.accountInfo.payout_address_verified &&
            this.payoutAddressInput &&
            this.accountService.accountInfo.setting.payout_address === this.payoutAddressInput);
  }

  hidePayoutAddressNotVerifiedIcon() {
    return ((this.accountService.accountInfo.payout_address_verified &&
            this.accountService.accountInfo.setting.payout_address === this.payoutAddressInput) ||
            this.payoutAddressInput.length === 0);
  }
}
