import { Component } from '@angular/core';

@Component({
  selector: 'ngx-footer',
  styleUrls: ['./footer.component.scss'],
  template: `
    <span class="copyright">
      © {{ date.getFullYear() }} GG Pool
    </span>
    <div class="disclosures">
      <a [routerLink]="['/statements/terms']">Terms</a>
      <a [routerLink]="['/statements/privacy']">Privacy</a>
      <a [routerLink]="['/statements/fees']">Fees</a>
      <a [routerLink]="['/statements/about']">About</a>
      <a [routerLink]="['/statements/faq']">FAQ</a>
    </div>
    <div class="socials">
      <a href="https://discord.gg/GDwtJyf7Ps" target="_blank">
        <ion-icon name="logo-discord"></ion-icon>
      </a>
      <a href="https://ggpool.medium.com" target="_blank">
        <ion-icon name="logo-medium" value="test"></ion-icon>
      </a>
      <a href="https://twitter.com/ggpools" target="_blank">
        <ion-icon name="logo-twitter"></ion-icon>
      </a>
      <a href="https://github.com/ggmaan" target="_blank">
        <ion-icon name="logo-github"></ion-icon>
      </a>
    </div>
  `,
})
export class FooterComponent {
  date: Date = new Date();
}
