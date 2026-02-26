import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductionService } from '../../services/production.service';
import { ProductionRecord } from '../../models/production.model';
import { MatTableModule } from '@angular/material/table';

interface TonnageByMaterialHour {
  hour: number;
  [material: string]: number;
}

@Component({
  selector: 'app-reporte-tonelaje',
  standalone: true,
  imports: [CommonModule, MatTableModule],
  template: `
    <div class="table-container">
      <h2 class="text-xl font-bold mb-2 text-center">3.2 — Tonelaje por Material para cada Hora del Turno</h2>
      <p class="text-sm text-gray-600 mb-4 text-center px-4">
        Tonelaje agrupado por tipo de material y hora de descarga, ordenado descendentemente por hora (productionact.json).
      </p>

      @if (dataSource.length > 0) {
        <div class="overflow-x-auto">
          <table mat-table [dataSource]="dataSource" class="w-full mat-elevation-z2">
            <!-- Hour Column -->
            <ng-container matColumnDef="hour">
              <th mat-header-cell *matHeaderCellDef class="font-bold bg-gray-100">Hora</th>
              <td mat-cell *matCellDef="let row" class="font-semibold">{{ row.hour }}:00</td>
              <td mat-footer-cell *matFooterCellDef class="font-bold bg-gray-200">TOTAL</td>
            </ng-container>

            <!-- Material Columns -->
            @for (material of materials; track material) {
              <ng-container [matColumnDef]="material">
                <th mat-header-cell *matHeaderCellDef class="font-bold bg-gray-100 text-right">{{ material }}</th>
                <td mat-cell *matCellDef="let row" class="text-right">
                  {{ row[material] ? (row[material] | number:'1.1-1':'es') : '—' }}
                </td>
                <td mat-footer-cell *matFooterCellDef class="font-bold bg-gray-200 text-right">
                  {{ getTotalByMaterial(material) | number:'1.1-1':'es' }}
                </td>
              </ng-container>
            }

            <!-- Total Row Column -->
            <ng-container matColumnDef="totalRow">
              <th mat-header-cell *matHeaderCellDef class="font-bold bg-gray-100 text-right">Total Hora</th>
              <td mat-cell *matCellDef="let row" class="font-bold text-right text-blue-700">
                {{ getRowTotal(row) | number:'1.1-1':'es' }}
              </td>
              <td mat-footer-cell *matFooterCellDef class="font-bold bg-gray-200 text-right text-blue-900">
                {{ getGrandTotal() | number:'1.1-1':'es' }}
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"
                [class.bg-blue-50]="isEvenRow(row)"></tr>
            <tr mat-footer-row *matFooterRowDef="displayedColumns" class="font-bold"></tr>
          </table>
        </div>
      }
    </div>
  `,
  styles: `
    .table-container {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      margin-bottom: 24px;
    }
    table {
      width: 100%;
    }
  `,
})
export class ReporteTonelajeComponent implements OnInit {
  dataSource: TonnageByMaterialHour[] = [];
  materials: string[] = [];
  displayedColumns: string[] = [];

  private readonly productionService = inject(ProductionService);

  ngOnInit(): void {
    this.productionService.getProductionAct().subscribe((data) => {
      this.buildTable(data);
    });
  }

  private buildTable(data: ProductionRecord[]): void {
    const materialsSet = new Set<string>();
    const grouped: Record<number, Record<string, number>> = {};

    for (const record of data) {
      const hour = record.hour;
      const material = record.dim_name_material;
      materialsSet.add(material);

      if (!grouped[hour]) {
        grouped[hour] = {};
      }
      grouped[hour][material] = (grouped[hour][material] || 0) + record.tons;
    }

    this.materials = Array.from(materialsSet).sort();

    const hours = Object.keys(grouped)
      .map(Number)
      .sort((a, b) => b - a);

    this.dataSource = hours.map((hour) => {
      const row: TonnageByMaterialHour = { hour };
      for (const material of this.materials) {
        row[material] = grouped[hour][material] || 0;
      }
      return row;
    });

    this.displayedColumns = ['hour', ...this.materials, 'totalRow'];
  }

  getRowTotal(row: TonnageByMaterialHour): number {
    return this.materials.reduce((sum, m) => sum + ((row[m] as number) || 0), 0);
  }

  getTotalByMaterial(material: string): number {
    return this.dataSource.reduce((sum, row) => sum + ((row[material] as number) || 0), 0);
  }

  getGrandTotal(): number {
    return this.dataSource.reduce((sum, row) => sum + this.getRowTotal(row), 0);
  }

  isEvenRow(row: TonnageByMaterialHour): boolean {
    return this.dataSource.indexOf(row) % 2 === 0;
  }
}

