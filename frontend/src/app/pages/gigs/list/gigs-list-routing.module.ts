import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GigsListPage } from './gigs-list.page';

const routes: Routes = [
  {
    path: '',
    component: GigsListPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GigsListPageRoutingModule {}
