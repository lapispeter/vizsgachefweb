import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Chef {
  id: number;
  name: string;
  cuisine: string;
  dailyRate: number;
  image: string;
}

export interface BerlesRequest {
  uid: number;
  chefId: number;
  startDate: string;
  endDate: string;
  dailyRate: number;
  baseFee: number;
}

@Injectable({
  providedIn: 'root'
})
export class BerlesService {

  private chefsUrl = 'http://localhost:3000/chefs';
  private berlesUrl = 'http://localhost:8000/api/berlesek';

  constructor(private http: HttpClient) {}

  getChefs(): Observable<Chef[]> {
    return this.http.get<Chef[]>(this.chefsUrl);
  }

  createBerles(berles: BerlesRequest): Observable<any> {
    return this.http.post(this.berlesUrl, berles);
  }

}