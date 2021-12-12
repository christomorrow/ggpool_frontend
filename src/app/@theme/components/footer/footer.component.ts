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
      <a href="https://discord.gg/GDwtJyf7Ps" target="_blank" class="ion ion-social-twitter">
        <ion-icon name="logo-discord"></ion-icon>
      </a>
      <a href="https://ggpool.medium.com" target="_blank" class="ion ion-social-twitter">
        <ion-icon name="logo-medium"></ion-icon>
      </a>
      <a href="https://twitter.com/ggpools" target="_blank" class="ion ion-social-twitter">
        <ion-icon name="logo-twitter"></ion-icon>
      </a>
      <a href="https://github.com/ggmaan" target="_blank" class="ion ion-social-twitter">
        <ion-icon name="logo-github"></ion-icon>
      </a>
    </div>
  `,
})
export class FooterComponent {
}
