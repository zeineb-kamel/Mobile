import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GigsDetailPage } from './gigs-detail.page';

const routes: Routes = [
  {
    path: '',
    component: GigsDetailPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GigsDetailPageRoutingModule {}
