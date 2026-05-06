import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { OffersDetailPage } from './offers-detail.page';
import { OffersDetailPageRoutingModule } from './offers-detail-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OffersDetailPageRoutingModule
  ],
  declarations: [OffersDetailPage]
})
export class OffersDetailPageModule {}
