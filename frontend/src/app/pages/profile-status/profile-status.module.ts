import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ProfileStatusPageRoutingModule } from './profile-status-routing.module';
import { ProfileStatusPage } from './profile-status.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ProfileStatusPageRoutingModule
  ],
  declarations: [ProfileStatusPage]
})
export class ProfileStatusPageModule {}
