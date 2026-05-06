import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OffersCreatePage } from './offers-create.page';

const routes: Routes = [
  {
    path: '',
    component: OffersCreatePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OffersCreatePageRoutingModule {}
