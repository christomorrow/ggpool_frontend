import { Component, OnInit } from '@angular/core';
import {LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { FarmedBlock } from '../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-info-public', // This can be anything or removed
  styleUrls: ['./farmer-info-public.component.scss'],
  templateUrl: './farmer-info-public.component.html',
})
export class FarmerInfoPublicComponent implements OnInit {

  constructor(private apiService: GGPoolApiService) {}

  ngOnInit() {
  }
}
