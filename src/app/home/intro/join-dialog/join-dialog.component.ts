import { Component } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-join-dialog',
  templateUrl: './join-dialog.component.html',
  styleUrls: ['./join-dialog.component.scss'],
})

export class JoinDialogComponent {
  constructor(protected ref: NbDialogRef<JoinDialogComponent>) {}

  dismiss() {
    this.ref.close();
  }
}
