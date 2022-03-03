import { Component, OnInit } from '@angular/core';
import { NbDialogRef, NbWindowControlButtonsConfig } from '@nebular/theme';

import { AccountInfo,  Harvester } from '../../../../../../@core/data/ggpool-api-account-types';
import { Harvester as HarvesterData } from '../../../../../../@core/data/ggpool-api-types';
import { BaseComponent } from '../../../../../../@core/base/base.component';
import { GGPoolAccountService } from '../../../../../../@core/service/ggpool-account.service';
import { GGPoolApiService } from '../../../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-setting-dialog',
  templateUrl: './setting-dialog.component.html',
  styleUrls: ['./setting-dialog.component.scss'],
})

export class SettingDialogComponent extends BaseComponent implements OnInit {

  harvester_id: string;
  harvesterData: HarvesterData;
  harvester: Harvester;
  settingsSub;
  errorMessage: string = '';
  submitSuccess: boolean = false;
  accountInfoSub;

  constructor(private apiService: GGPoolApiService,
              protected dialogRef: NbDialogRef<SettingDialogComponent>,
              public account: GGPoolAccountService) {
    super();
    this.account.reloadAccountInfo();
  }

  ngOnInit(): void {
    this.harvester = this.getHarvester();
  }

  getHarvester() {
    for (const harvester of this.account.accountInfo.harvesters) {
      if (harvester.id === this.harvester_id) {
        return harvester;
      }
    }
    // Create new empty AccountInfo.Harvester if settings not found.
    return {id: this.harvester_id, setting: {alias: '', hide: false}};
  }

  save(): void {
    const form: FormData = new FormData();
    form.append('harvester', JSON.stringify(this.harvester));

    this.settingsSub = this.apiService.putAccountInfo(form)
      .subscribe(successResp => {
        this.submitSuccess = true;
        this.account.reloadAccountInfo();
        this.dialogRef.close();
      }, errorResp => {
        if (errorResp.error !== '') {
          this.errorMessage = errorResp.error;
        } else {
          this.errorMessage = 'Failed to save settings.';
        }
      });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
