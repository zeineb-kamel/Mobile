import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { GigsListPage } from './gigs-list.page';
import { GigsListPageRoutingModule } from './gigs-list-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GigsListPageRoutingModule
  ],
  declarations: [GigsListPage]
})
export class GigsListPageModule {}
