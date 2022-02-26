import { Component, OnInit, OnChanges, ViewChild, ViewContainerRef,
        ComponentFactoryResolver, AfterViewInit } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';

import { NbThemeService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { delay, filter } from 'rxjs/operators';

import { Utils } from '../../../../@core/utils/utils';
import { BaseComponent } from '../../../../@core/base/base.component';
import { Netspace, BlockReward, FarmerInfo, PlotSize, Harvester } from '../../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';

import { DetailedHarvesterComponent } from './detailed-harvester/detailed-harvester.component';
import { OverviewHarvesterComponent } from './overview-harvester/overview-harvester.component';


@Component({
  selector: 'ngx-farmer-public-harvesters',
  templateUrl: './tab-harvesters.component.html',
})
export class TabHarvestersComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('dynamicComponent', { read: ViewContainerRef }) myRef;
  public harvesterId: string;
  rendered: boolean = false;
  public currentView: string = '';
  public detailedHarvester: DetailedHarvesterComponent;

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private router: Router,
              private activatedRoute: ActivatedRoute,
              private componentFactoryResolver: ComponentFactoryResolver) {
    super();
    router.events.pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.harvesterId = activatedRoute.snapshot.queryParams.harvester;
        if (this.harvesterId && this.rendered) {
          this.loadHarvesterDetail();
        }
    });
  }

  ngAfterViewInit() {
    this.rendered = true;
    if (this.harvesterId) {
      this.loadHarvesterDetail();
    } else {
      this.loadHarvesterOverview();
    }
  }

  loadHarvesterOverview() {
    if (this.currentView === 'overview') {
      return;
    }
    this.myRef.clear();
    this.detailedHarvester = null;
    const childComponent = this.componentFactoryResolver.resolveComponentFactory(OverviewHarvesterComponent);
    const ref = this.myRef.createComponent(childComponent);
    ref.changeDetectorRef.detectChanges();
    this.currentView = 'overview';
  }

  loadHarvesterDetail() {
    if (this.currentView === 'detail') {
      return;
    }
    this.myRef.clear();
    const childComponent = this.componentFactoryResolver.resolveComponentFactory(DetailedHarvesterComponent);
    const componentRef = this.myRef.createComponent(childComponent);
    componentRef.instance.data = {
      harvester_id: this.harvesterId,
      harvester: {
        alias: '',
      },
    };
    componentRef.changeDetectorRef.detectChanges();
    this.currentView = 'detail';
    this.detailedHarvester = componentRef.instance;
  }

}
