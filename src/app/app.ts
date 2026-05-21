import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { SearchService } from './services/search.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  constructor(private searchService: SearchService) {}

  onNavbarSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchService.setSearchText(input.value);
  }

}