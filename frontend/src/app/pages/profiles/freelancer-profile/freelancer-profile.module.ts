import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { FreelancerProfilePage } from './freelancer-profile.page';
import { FreelancerProfilePageRoutingModule } from './freelancer-profile-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FreelancerProfilePageRoutingModule
  ],
  declarations: [FreelancerProfilePage]
})
export class FreelancerProfilePageModule {}
