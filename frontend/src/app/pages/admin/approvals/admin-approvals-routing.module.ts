import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminApprovalsPage } from './admin-approvals.page';

const routes: Routes = [
  {
    path: '',
    component: AdminApprovalsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminApprovalsPageRoutingModule {}
