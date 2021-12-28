import { Component } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';
import { interval } from 'rxjs';

@Component({
  selector: 'ngx-notice-box',
  templateUrl: './notice-box.component.html',
  styleUrls: ['./notice-box.component.scss'],
})

export class NoticeBoxComponent {
  public show: boolean = false;
  public title: string;
  public message: string;
  private closeIntervalSub;

  public display(title, message): void {
    this.show = true;
    this.title = title;
    this.message = message;
    this.closeIntervalSub = interval(10000).subscribe(() => {
        this.hide();
    });
  }

  public hide(): void {
    this.show = false;
    if (this.closeIntervalSub) {
      this.closeIntervalSub.unsubscribe();
    }
  }
}
