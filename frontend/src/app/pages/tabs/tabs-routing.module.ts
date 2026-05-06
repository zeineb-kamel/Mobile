import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', loadChildren: () => import('../home/home.module').then(m => m.HomePageModule) },
      { path: 'gigs', loadChildren: () => import('../gigs/list/gigs-list.module').then(m => m.GigsListPageModule) },
      { path: 'offers', loadChildren: () => import('../offers/list/offers-list.module').then(m => m.OffersListPageModule) },
      { path: 'store', loadChildren: () => import('../store/list/store-list.module').then(m => m.StoreListPageModule) },
      { path: 'messages', loadChildren: () => import('../messages/list/messages-list.module').then(m => m.MessagesListPageModule) },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule {}
