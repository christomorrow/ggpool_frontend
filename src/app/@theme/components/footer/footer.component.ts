import { Component } from '@angular/core';

@Component({
  selector: 'ngx-footer',
  styleUrls: ['./footer.component.scss'],
  template: `
    <span>
      © 2021 GGPool
    </span>
    <div class="disclosures">
      <a [routerLink]="['/terms']">Terms</a>
      <a [routerLink]="['/privacy']">Privacy</a>
      <a [routerLink]="['/about']">About</a>
      <a [routerLink]="['/faq']">FAQ</a>
    </div>
    <div class="socials">
      <a href="#" target="_blank" class="ion ion-social-discord"></a>
      <a href="#" target="_blank" class="ion ion-social-twitter"></a>
    </div>
  `,
})
export class FooterComponent {
}
