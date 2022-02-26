/**
 * @license
 * Copyright Akveo. All Rights Reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */
import { Component, OnInit } from '@angular/core';
import { AnalyticsService } from './@core/utils/analytics.service';
import { SeoService } from './@core/utils/seo.service';
import { NbIconLibraries } from '@nebular/theme';

@Component({
  selector: 'ngx-app',
  template: `
    <ngx-one-column-layout>
      <router-outlet></router-outlet>
    </ngx-one-column-layout>
  `,
})
export class AppComponent implements OnInit {

  constructor(private analytics: AnalyticsService, private seoService: SeoService,
              private iconLibraries: NbIconLibraries) {
      this.iconLibraries.registerSvgPack(
        'ggpool-icons',
        {
          'chia': '<img src="../assets/images/chia.svg" width="26px" height="26px">',
          'farmer_anomalous': '<img src="../assets/images/farmer_anomalous.png" width="26px" height="26px">',
          'farmer_login': '<img src="../assets/images/farmer_login.png" >',
          'plant_dead': '<img src="../assets/images/plant_dead.png" width="26px" height="26px">',
          'plant_wilting': '<img src="../assets/images/plant_wilting.png" width="26px" height="26px">',
        });
  }

  ngOnInit() {
    this.analytics.trackPageViews();
    this.seoService.trackCanonicalChanges();
  }
}
