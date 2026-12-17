import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Page header with logo. The light theme (detail page) also shows the "Create survey" button. */
@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  theme = input<'dark' | 'light'>('dark');
}
