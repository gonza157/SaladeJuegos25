import { Component } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CabeceraComponent } from "./componentes/cabecera/cabecera.component";
import { filter } from 'rxjs/operators';

@Component({
    selector: 'app-root',
    standalone: true,
    templateUrl: './app.component.html',
    styleUrl: './app.component.css',
    imports: [RouterOutlet, CommonModule, CabeceraComponent]
})
export class AppComponent {
  title = 'salajuegos24';
  currentRoute: string = '';

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
      });
  }

  isLoginPage(): boolean {
    return this.currentRoute === '/login' || this.currentRoute === '/registro';
  }
}
