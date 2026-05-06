import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { OffersListPage } from './offers-list.page';
import { OffersListPageRoutingModule } from './offers-list-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OffersListPageRoutingModule
  ],
  declarations: [OffersListPage]
})
export class OffersListPageModule {}
