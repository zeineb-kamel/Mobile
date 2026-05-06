import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AdminApprovalsPage } from './admin-approvals.page';
import { AdminApprovalsPageRoutingModule } from './admin-approvals-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AdminApprovalsPageRoutingModule
  ],
  declarations: [AdminApprovalsPage]
})
export class AdminApprovalsPageModule {}
