import { Component } from '@angular/core';
import { Footer } from '../../components/footer/footer';
import { Header } from '../../components/header/header';
import { OWNER } from '../../constants/owner';

/** Legal notice (Impressum) of the site. */
@Component({
  imports: [Header, Footer],
  selector: 'app-legal-notice',
  styleUrl: './legal-notice.scss',
  templateUrl: './legal-notice.html',
})
export class LegalNotice {
  readonly owner = OWNER;
}
