import { Component, OnInit } from '@angular/core';
import {LocalDataSource } from 'ng2-smart-table';

import { GGPoolApiService } from '../../@core/service/ggpool-api.service';
import { FarmedBlock } from '../../@core/data/ggpool-api-types';

@Component({
  selector: 'ngx-farmer-public', // This can be anything or removed
  styleUrls: ['./farmer-public.component.scss'],
  templateUrl: './farmer-public.component.html',
})
export class FarmerPublicComponent implements OnInit {

  constructor(private apiService: GGPoolApiService) {}

  ngOnInit() {
  }
}
