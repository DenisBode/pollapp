import { Component, output } from '@angular/core';

/** Hero section of the home screen with the "New survey" button. */
@Component({
  selector: 'app-hero',
  styleUrl: './hero.scss',
  templateUrl: './hero.html',
})
export class Hero {
  openCreate = output<void>();
}
