import { NgModule } from '@angular/core';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import {
  NbCardModule,
  NbAccordionModule,
} from '@nebular/theme';

import { ThemeModule } from '../@theme/theme.module';
import { StatementsComponent } from './statements.component';
import { TermsComponent } from './terms/terms.component';
import { AboutComponent } from './about/about.component';
import { FaqComponent } from './faq/faq.component';
import { PrivacyComponent } from './privacy/privacy.component';
import { FeesComponent } from './fees/fees.component';

// TODO: Clean up imports. We probably don't need any charts at a minimum.
@NgModule({
  imports: [
    ThemeModule,
    NbCardModule,
    NbAccordionModule,
  ],
  declarations: [
    StatementsComponent,
    TermsComponent,
    AboutComponent,
    FaqComponent,
    PrivacyComponent,
    FeesComponent,
  ],
  providers: [
  ],
  exports: [
    StatementsComponent,
    TermsComponent,
    AboutComponent,
    FaqComponent,
    PrivacyComponent,
    FeesComponent,
  ],
})
export class StatementsModule { }
