import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { ProductionRecord } from '../models/production.model';

@Injectable({ providedIn: 'root' })
export class ProductionService {
  private readonly http = inject(HttpClient);

  private productionAct$?: Observable<ProductionRecord[]>;
  private productionPrev$?: Observable<ProductionRecord[]>;

  getProductionAct(): Observable<ProductionRecord[]> {
    if (!this.productionAct$) {
      this.productionAct$ = this.http
        .get<ProductionRecord[]>('productionact.json')
        .pipe(shareReplay(1));
    }
    return this.productionAct$;
  }

  getProductionPrev(): Observable<ProductionRecord[]> {
    if (!this.productionPrev$) {
      this.productionPrev$ = this.http
        .get<ProductionRecord[]>('productionprev.json')
        .pipe(shareReplay(1));
    }
    return this.productionPrev$;
  }
}

