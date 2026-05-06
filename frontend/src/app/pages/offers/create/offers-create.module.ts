import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { OffersCreatePage } from './offers-create.page';
import { OffersCreatePageRoutingModule } from './offers-create-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OffersCreatePageRoutingModule
  ],
  declarations: [OffersCreatePage]
})
export class OffersCreatePageModule {}
