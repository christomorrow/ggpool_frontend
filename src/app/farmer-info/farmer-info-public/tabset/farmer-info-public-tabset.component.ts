import { Component, OnInit } from '@angular/core';
import {LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../../../@core/service/ggpool-api.service';
import { FarmedBlock } from '../../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public-tabset',
  styleUrls: ['./farmer-info-public-tabset.component.scss'],
  templateUrl: './farmer-info-public-tabset.component.html',
})
export class FarmerInfoPublicTabsetComponent implements OnInit {

  cardSummary: any = {
    estPlotSize: '1.401 PiB',
    unpaidXch: 0.012345,
    totalPaidXch: 123.456,
    pplnsPoints: 99999,
    blocksFound: 12,
    roundShare: '0.00028%',
  };

  constructor(private apiService: GGPoolApiService) {}

  ngOnInit() {
  }
}
