import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'days' },
  {
    path: 'days',
    title: 'Days',
    loadComponent: () => import('./pages/days/days').then((m) => m.DaysPage),
  },
  {
    path: 'days/:day',
    title: (route) => `${route.paramMap.get('day')}`,
    loadComponent: () => import('./pages/day/day').then((m) => m.DayPage),
  },
  {
    path: 'speakers',
    title: 'Speakers',
    loadComponent: () => import('./pages/speakers/speakers').then((m) => m.SpeakersPage),
  },
  {
    path: 'search',
    title: 'Search',
    loadComponent: () => import('./pages/search/search').then((m) => m.SearchPage),
  },
  { path: '**', redirectTo: 'days' },
];
