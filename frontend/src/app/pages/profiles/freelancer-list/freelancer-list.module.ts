import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { FreelancerListPage } from './freelancer-list.page';
import { FreelancerListPageRoutingModule } from './freelancer-list-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FreelancerListPageRoutingModule
  ],
  declarations: [FreelancerListPage]
})
export class FreelancerListPageModule {}
