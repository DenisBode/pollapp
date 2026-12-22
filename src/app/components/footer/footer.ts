import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Page footer with the links to the legal notice and the privacy policy. */
@Component({
  imports: [RouterLink],
  selector: 'app-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  theme = input<'dark' | 'light'>('dark');
}
