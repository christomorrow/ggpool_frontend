import { Component, OnInit, Input, ChangeDetectorRef, ViewEncapsulation } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NbThemeService, NbDialogService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { delay } from 'rxjs/operators';

import { Harvester } from '../../../../../@core/data/ggpool-api-types';
import { AccountInfo, Harvester as HarvesterAccount } from '../../../../../@core/data/ggpool-api-account-types';
import { Utils } from '../../../../../@core/utils/utils';
import { BaseComponent } from '../../../../../@core/base/base.component';
import { GGPoolApiService } from '../../../../../@core/service/ggpool-api.service';
import { SettingDialogComponent } from './harvester-setting/setting-dialog.component';
import { GGPoolAccountService } from '../../../../../@core/service/ggpool-account.service';

@Component({
  selector: 'ngx-detailed-harvester',
  styleUrls: ['./detailed-harvester.component.scss'],
  templateUrl: './detailed-harvester.component.html',
})

export class DetailedHarvesterComponent extends BaseComponent implements OnInit {
  @Input() data: any;

  harvesterSub;
  accountInfoSub;
  harvester: HarvesterAccount = null;
  settings = {
    alias: '',
  };

  constructor(private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute,
              private changeDetectorRef: ChangeDetectorRef,
              private dialogService: NbDialogService,
              public account: GGPoolAccountService) {
    super();
  }

  ngOnInit(): void {
    const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
    const queryParams = { launcher_id: launcherId.replace(/^(0x)/, '') };

    this.harvesterSub = this.apiService.getHarvesterTable(queryParams)
      .subscribe((harvesters: Harvester[]) => {
        // Selects the correct harvester row data for this chart.
        for (const harvester of harvesters.values()) {
          if (harvester.harvester_id.startsWith(this.data.harvester_id)) {
            this.data.harvester = harvester;
            // this.data.api_service_observer = this.apiService.getHarvesterTable(queryParams);
            this.changeDetectorRef.detectChanges();
          }
        }
      });

    this.accountInfoSub = this.apiService.getAccountInfo()
      .subscribe((accountInfo: AccountInfo) => {
        if (accountInfo) {
          for (const harvester of accountInfo.harvesters.values()) {
            if (harvester.id.startsWith(this.data.harvester_id)) {
              this.harvester = harvester;
            }
          }
        }
      });
  }

  open() {
    this.dialogService.open(SettingDialogComponent,
      {
        closeOnBackdropClick: false,
        context: {
          harvester_id: this.data.harvester.harvester_id,
        },
      });
  }

  public getHarvesterLabel(): string {
    return (this.harvester && this.harvester.setting.name) ? this.harvester.setting.name : this.data.harvester.alias;
  }
}
