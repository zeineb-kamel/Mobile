import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { StoreDetailPage } from './store-detail.page';
import { StoreDetailPageRoutingModule } from './store-detail-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    StoreDetailPageRoutingModule
  ],
  declarations: [StoreDetailPage]
})
export class StoreDetailPageModule {}
