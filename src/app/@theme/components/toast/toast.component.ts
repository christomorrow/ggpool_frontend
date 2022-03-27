import { Component, HostBinding } from '@angular/core';
import { NbGlobalPhysicalPosition, NbToastrService, NbComponentStatus } from '@nebular/theme';

@Component({
  selector: 'ngx-toast',
  template: ``,
  styles: [
      `
      ::ng-deep nb-layout-column {
        height: 80vw;
      }
    `,
  ],
})
export class ToastComponent {
  private index: number = 0;

  @HostBinding('class')
  positions = NbGlobalPhysicalPosition;

  constructor(private toastrService: NbToastrService) {
  }

  show(message: String, status: NbComponentStatus) {
    this.toastrService.show(message, '', { position: this.positions.BOTTOM_LEFT, status });
  }
}
