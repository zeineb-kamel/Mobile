import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadChildren: () => import('./pages/auth/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'register',
    loadChildren: () => import('./pages/auth/register/register.module').then(m => m.RegisterPageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./pages/home/home.module').then(m => m.HomePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'gigs',
    loadChildren: () => import('./pages/gigs/list/gigs-list.module').then(m => m.GigsListPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'gigs/:id',
    loadChildren: () => import('./pages/gigs/detail/gigs-detail.module').then(m => m.GigsDetailPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'gigs/manage/create',
    loadChildren: () => import('./pages/gigs/manage/gigs-manage.module').then(m => m.GigsManagePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] }
  },
  {
    path: 'gigs/manage/:id',
    loadChildren: () => import('./pages/gigs/manage/gigs-manage.module').then(m => m.GigsManagePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] }
  },
  {
    path: 'freelancers',
    loadChildren: () => import('./pages/profiles/freelancer-list/freelancer-list.module').then(m => m.FreelancerListPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['client', 'admin'] }
  },
  {
    path: 'freelancer/:id',
    loadChildren: () => import('./pages/profiles/freelancer-profile/freelancer-profile.module').then(m => m.FreelancerProfilePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'offers',
    loadChildren: () => import('./pages/offers/list/offers-list.module').then(m => m.OffersListPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'offers/:id',
    loadChildren: () => import('./pages/offers/detail/offers-detail.module').then(m => m.OffersDetailPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'offers/create/new',
    loadChildren: () => import('./pages/offers/create/offers-create.module').then(m => m.OffersCreatePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['client'] }
  },
  {
    path: 'proposals',
    loadChildren: () => import('./pages/proposals/proposals.module').then(m => m.ProposalsPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'messages',
    loadChildren: () => import('./pages/messages/list/messages-list.module').then(m => m.MessagesListPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'messages/:id',
    loadChildren: () => import('./pages/messages/chat/chat.module').then(m => m.ChatPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'store',
    loadChildren: () => import('./pages/store/list/store-list.module').then(m => m.StoreListPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'store/:id',
    loadChildren: () => import('./pages/store/detail/store-detail.module').then(m => m.StoreDetailPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'store/manage/create',
    loadChildren: () => import('./pages/store/manage/store-manage.module').then(m => m.StoreManagePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client'] }
  },
  {
    path: 'store/manage/:id',
    loadChildren: () => import('./pages/store/manage/store-manage.module').then(m => m.StoreManagePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client'] }
  },
  {
    path: 'admin/dashboard',
    loadChildren: () => import('./pages/admin/dashboard/admin-dashboard.module').then(m => m.AdminDashboardPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['admin'] }
  },
  {
    path: 'admin/approvals',
    loadChildren: () => import('./pages/admin/approvals/admin-approvals.module').then(m => m.AdminApprovalsPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['admin'] }
  },
  {
    path: 'onboarding',
    loadChildren: () => import('./pages/onboarding/onboarding.module').then(m => m.OnboardingPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] }
  },
  {
    path: 'profile-status',
    loadChildren: () => import('./pages/profile-status/profile-status.module').then(m => m.ProfileStatusPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] }
  },
  {
    path: 'profile',
    loadChildren: () => import('./pages/profile/profile.module').then(m => m.ProfilePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['freelancer', 'client', 'admin'] }
  },
  {
    path: 'admin/categories',
    loadChildren: () => import('./pages/admin/categories/admin-categories.module').then(m => m.AdminCategoriesPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['admin'] }
  },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
