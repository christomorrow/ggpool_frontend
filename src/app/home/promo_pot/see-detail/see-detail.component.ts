import { Component } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-see-detail',
  templateUrl: './see-detail.component.html',
  styleUrls: ['./see-detail.component.scss'],
})

export class SeeDetailComponent {

  minimumSpace: String;
  payoutDay: String;
  payoutAmount: number;

  constructor(protected ref: NbDialogRef<SeeDetailComponent>) {}

  dismiss() {
    this.ref.close();
  }
}
