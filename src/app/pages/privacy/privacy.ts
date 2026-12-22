import { Component } from '@angular/core';
import { Footer } from '../../components/footer/footer';
import { Header } from '../../components/header/header';
import { OWNER } from '../../constants/owner';

/** Privacy policy (Datenschutzerklärung) of the site. */
@Component({
  imports: [Header, Footer],
  selector: 'app-privacy',
  styleUrl: './privacy.scss',
  templateUrl: './privacy.html',
})
export class Privacy {
  readonly owner = OWNER;
}
