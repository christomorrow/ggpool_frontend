import { Component } from '@angular/core';
import { NbDialogService } from '@nebular/theme';

import { JoinDialogComponent } from './join-dialog/join-dialog.component';

@Component({
  selector: 'ngx-intro',
  styleUrls: ['./intro.component.scss'],
  templateUrl: './intro.component.html',
})
export class IntroComponent {

  constructor(private dialogService: NbDialogService) {}

  public showPopup(): void {
    this.dialogService.open(JoinDialogComponent, { hasScroll: true });
  }
}
