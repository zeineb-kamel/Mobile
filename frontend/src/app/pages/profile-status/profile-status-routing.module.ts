import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProfileStatusPage } from './profile-status.page';

const routes: Routes = [
  {
    path: '',
    component: ProfileStatusPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProfileStatusPageRoutingModule {}
