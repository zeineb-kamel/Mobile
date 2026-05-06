import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { GigsDetailPage } from './gigs-detail.page';
import { GigsDetailPageRoutingModule } from './gigs-detail-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GigsDetailPageRoutingModule
  ],
  declarations: [GigsDetailPage]
})
export class GigsDetailPageModule {}
