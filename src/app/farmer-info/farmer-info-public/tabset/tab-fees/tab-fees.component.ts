import { Component, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbThemeService } from '@nebular/theme';

import { BaseComponent } from '../../../../@core/base/base.component';
import { Discount } from '../../../../@core/data/ggpool-api-types';
import { GGPoolApiService } from '../../../../@core/service/ggpool-api.service';

@Component({
  selector: 'ngx-farmer-info-public-fees',
  styleUrls: ['./tab-fees.component.scss'],
  templateUrl: './tab-fees.component.html',
})
export class TabFeesComponent extends BaseComponent implements OnInit {

  discountInfoSub;
  // TODO: Figure out why this is needed to prevent errors. If you look in the console,
  // it will throw a bunch of errors because discount is uninitialized.
  discount: Discount = {
    rank: 0,
    tenure: 0,
    promo: 0,
  };
  finalFee: string;
  pieChartValues: { name: string; value: number }[];

  constructor(private themeService: NbThemeService,
              private apiService: GGPoolApiService,
              private activatedRoute: ActivatedRoute) {
    super();
  }

  ngOnInit(): void {
    this.themeService.getJsTheme()
      .subscribe(theme => {
        const launcherId = this.activatedRoute.snapshot.paramMap.get('launcher_id');
        const queryParams = { launcher_id: launcherId };
        const eTheme: any = theme.variables.poolNetspace;

        this.discountInfoSub = this.apiService.getDiscountInfo(queryParams)
          .subscribe((discount: Discount) => {
            this.discount = discount;
            let fees = 1 - (discount.rank - discount.tenure - discount.promo);
            fees = Math.max(0, fees);
            this.finalFee = fees.toFixed(2) + '%';
            this.pieChartValues = [
              {name: 'rank', value: discount.rank},
              {name: 'tenure', value: discount.tenure},
              {name: 'promo', value: discount.promo},
            ];
          });
      });
  }
}
