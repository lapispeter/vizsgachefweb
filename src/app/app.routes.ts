import { Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { BerlesComponent } from './berles/berles.component';

export const routes: Routes = [

  {
    path: '',
    component: HomeComponent
  },

  {
    path: 'berles',
    component: BerlesComponent
  }

];