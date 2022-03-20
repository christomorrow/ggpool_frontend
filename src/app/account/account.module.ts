import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NbAuthModule } from '@nebular/auth';
import { NbLayoutModule, NbActionsModule, NbButtonModule, NbCardModule, NbDialogModule, NbInputModule,
         NbCheckboxModule, NbToggleModule, NbFormFieldModule, NbAlertModule, NbTooltipModule,
         NbRadioModule, NbAccordionModule } from '@nebular/theme';
import { NbIconModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../@theme/theme.module';
import { CommonModule } from '../common/common.module';

import { AccountRegisterComponent } from './register/account-register.component';
import { AccountLoginComponent } from './login/account-login.component';
import { AccountSettingsComponent } from './settings/account-settings.component';
import { AccountResetPasswordComponent } from './reset-password/account-reset-password.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ThemeModule,
    NbLayoutModule,
    NbAuthModule,
    NbActionsModule,
    NbButtonModule,
    NbCheckboxModule,
    NbToggleModule,
    NbCardModule,
    NbInputModule,
    NbDialogModule.forChild(),
    NbIconModule,
    Ng2SmartTableModule,
    NbFormFieldModule,
    NbAlertModule,
    NbTooltipModule,
    NbRadioModule,
    NbAccordionModule,
  ],
  declarations: [
    AccountRegisterComponent,
    AccountLoginComponent,
    AccountSettingsComponent,
    AccountResetPasswordComponent,
  ],
  exports: [
    AccountRegisterComponent,
    AccountLoginComponent,
    AccountSettingsComponent,
    AccountResetPasswordComponent,
  ],
})
export class AccountModule { }
