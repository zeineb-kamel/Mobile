import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { GigsManagePage } from './gigs-manage.page';
import { GigsManagePageRoutingModule } from './gigs-manage-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GigsManagePageRoutingModule
  ],
  declarations: [GigsManagePage]
})
export class GigsManagePageModule {}
