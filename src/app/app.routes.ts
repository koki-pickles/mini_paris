import { Routes } from '@angular/router';
import { GameComponent } from './game/game.component';
import { InterestsComponent } from './dating/interests.component';
import { HomeComponent } from './home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Mini Paris' },
  { path: 'interets', component: InterestsComponent, title: "Mini Paris · Centres d'intérêt" },
  { path: 'jeu', component: GameComponent, title: 'Mini Paris · Jeu' },
  { path: '**', redirectTo: '' },
];
