import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FreelancerListPage } from './freelancer-list.page';

const routes: Routes = [
  {
    path: '',
    component: FreelancerListPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FreelancerListPageRoutingModule {}
