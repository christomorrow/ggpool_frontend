import { NgModule } from '@angular/core';

import { NbDialogModule, NbCardModule, NbIconModule, NbButtonModule } from '@nebular/theme';
import {ClipboardModule} from '@angular/cdk/clipboard';

import { JoinDialogComponent } from './join-dialog/join-dialog.component';
import { IntroComponent } from './intro.component';
import { IonicModule } from '@ionic/angular';

@NgModule({
  imports: [
    NbCardModule,
    NbButtonModule,
    NbDialogModule.forChild(),
    IonicModule.forRoot(),
    NbIconModule,
    ClipboardModule,
  ],
  declarations: [
    IntroComponent,
    JoinDialogComponent,
  ],
  exports: [IntroComponent],
})
export class IntroModule { }
