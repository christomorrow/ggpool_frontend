import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NbAuthModule } from '@nebular/auth';
import { NbLayoutModule, NbButtonModule, NbCardModule, NbDialogModule, NbInputModule, NbCheckboxModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../@theme/theme.module';
import { CommonModule } from '../common/common.module';

import { AccountRegisterComponent } from './register/account-register.component';
import { AccountLoginComponent } from './login/account-login.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ThemeModule,
    NbLayoutModule,
    NbAuthModule,
    NbButtonModule,
    NbCheckboxModule,
    NbCardModule,
    NbInputModule,
    NbDialogModule.forChild(),
    Ng2SmartTableModule,
  ],
  declarations: [
    AccountRegisterComponent,
    AccountLoginComponent,
  ],
  exports: [
    AccountRegisterComponent,
    AccountLoginComponent,
  ],
})
export class AccountModule { }
