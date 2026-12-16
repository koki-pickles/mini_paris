import { Routes } from '@angular/router';
import { GameComponent } from './game/game.component';
import { HomeComponent } from './home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Mini Paris' },
  { path: 'jeu', component: GameComponent, title: 'Mini Paris · Jeu' },
  { path: '**', redirectTo: '' },
];
