import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GigsManagePage } from './gigs-manage.page';

const routes: Routes = [
  {
    path: '',
    component: GigsManagePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GigsManagePageRoutingModule {}
