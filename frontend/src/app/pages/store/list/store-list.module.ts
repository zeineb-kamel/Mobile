import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { StoreListPage } from './store-list.page';
import { StoreListPageRoutingModule } from './store-list-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    StoreListPageRoutingModule
  ],
  declarations: [StoreListPage]
})
export class StoreListPageModule {}
