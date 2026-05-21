import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbCalendar, NgbDate, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';

import { SearchService } from '../services/search.service';
import { BerlesService, Chef, BerlesRequest } from '../services/berles.service';

@Component({
  selector: 'app-berles',
  imports: [CommonModule, FormsModule, NgbDatepickerModule],
  templateUrl: './berles.component.html',
  styleUrl: './berles.component.css'
})
export class BerlesComponent implements OnInit {

  chefs: Chef[] = [];
  searchText = '';

  selectedChef: Chef | null = null;

  fromDate: NgbDate | null = null;
  toDate: NgbDate | null = null;
  hoveredDate: NgbDate | null = null;

  minDate: NgbDate;

  successMessage = '';
  errorMessage = '';

  constructor(
    private berlesService: BerlesService,
    private searchService: SearchService,
    private calendar: NgbCalendar
  ) {
    const today = this.calendar.getToday();
    this.minDate = this.calendar.getNext(today, 'd', 1);
  }

  ngOnInit(): void {
    this.getChefs();

    this.searchService.searchText$.subscribe({
      next: (text) => {
        this.searchText = text;
      }
    });
  }

  getChefs(): void {
    this.berlesService.getChefs()
      .subscribe({
        next: (data) => {
          this.chefs = data;
        },
        error: () => {
          this.errorMessage = 'Nem sikerült betölteni a séfeket!';
        }
      });
  }

  selectChef(chef: Chef): void {
    this.selectedChef = chef;
    this.successMessage = '';
    this.errorMessage = '';
  }

  onDateSelection(date: NgbDate): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (date.before(this.minDate)) {
      this.errorMessage = 'A kezdő dátum minimum holnapi nap lehet!';
      return;
    }

    if (!this.fromDate || this.toDate) {
      this.fromDate = date;
      this.toDate = null;
      return;
    }

    if (date.before(this.fromDate) || date.equals(this.fromDate)) {
      this.fromDate = date;
      this.toDate = null;
      return;
    }

    const days = this.daysBetween(this.fromDate, date) + 1;

    if (days < 3) {
      this.errorMessage = 'A bérlés minimum 3 napos legyen!';
      return;
    }

    if (days > 14) {
      this.errorMessage = 'A bérlés maximum 14 napos lehet!';
      return;
    }

    this.toDate = date;
  }

  resetDates(): void {
    this.fromDate = null;
    this.toDate = null;
    this.hoveredDate = null;
    this.errorMessage = '';
  }

  daysBetween(start: NgbDate, end: NgbDate): number {
    const startDate = new Date(start.year, start.month - 1, start.day);
    const endDate = new Date(end.year, end.month - 1, end.day);

    const diff = endDate.getTime() - startDate.getTime();

    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  isHovered(date: NgbDate): boolean {
    return !!this.fromDate &&
           !this.toDate &&
           !!this.hoveredDate &&
           date.after(this.fromDate) &&
           date.before(this.hoveredDate);
  }

  isInside(date: NgbDate): boolean {
    return !!this.fromDate &&
           !!this.toDate &&
           date.after(this.fromDate) &&
           date.before(this.toDate);
  }

  isRange(date: NgbDate): boolean {
    return date.equals(this.fromDate) ||
           (!!this.toDate && date.equals(this.toDate)) ||
           this.isInside(date) ||
           this.isHovered(date);
  }

  isUnavailable(date: NgbDate): boolean {
    if (date.before(this.minDate)) {
      return true;
    }

    if (this.fromDate && !this.toDate && date.after(this.fromDate)) {
      const days = this.daysBetween(this.fromDate, date) + 1;
      return days < 3 || days > 14;
    }

    return false;
  }

  formatDate(date: NgbDate | null): string {
    if (!date) {
      return '-';
    }

    return `${date.year}.${date.month}.${date.day}.`;
  }

  toApiDate(date: NgbDate): string {
    const month = String(date.month).padStart(2, '0');
    const day = String(date.day).padStart(2, '0');

    return `${date.year}-${month}-${day}`;
  }

  submitBooking(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.selectedChef) {
      this.errorMessage = 'Kérem, válasszon ki egy séfet!';
      return;
    }

    if (!this.fromDate || !this.toDate) {
      this.errorMessage = 'Kérem, válassza ki a kezdő és záró dátumot!';
      return;
    }

    const booking: BerlesRequest = {
      uid: 101,
      chefId: Number(this.selectedChef.id),
      startDate: this.toApiDate(this.fromDate),
      endDate: this.toApiDate(this.toDate),
      dailyRate: Number(this.selectedChef.dailyRate),
      baseFee: 250
    };

    console.log('Küldött foglalás:', booking);

    this.berlesService.createBerles(booking)
      .subscribe({
        next: () => {
          this.selectedChef = null;
          this.fromDate = null;
          this.toDate = null;
          this.hoveredDate = null;

          this.errorMessage = '';
          this.successMessage = 'A foglalás sikeresen elküldve!';
        },
        error: (error) => {
          this.successMessage = '';

          if (error.error && error.error.message) {
            this.errorMessage = error.error.message;
          } else if (error.error && error.error.error) {
            this.errorMessage = error.error.error;
          } else {
            this.errorMessage = 'Hiba történt a foglalás elküldésekor!';
          }
        }
      });
  }

  get filteredChefs(): Chef[] {
    const text = this.searchText.toLowerCase();

    return this.chefs.filter(chef =>
      chef.name.toLowerCase().includes(text) ||
      chef.cuisine.toLowerCase().includes(text)
    );
  }

}