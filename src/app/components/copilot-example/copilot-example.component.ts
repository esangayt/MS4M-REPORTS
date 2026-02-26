import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ProductionService } from '../../services/production.service';
import { ProductionRecord } from '../../models/production.model';
import {
  ApexNonAxisChartSeries,
  ApexChart,
  ApexTitleSubtitle,
  ApexLegend,
  ApexResponsive,
  ApexDataLabels,
  ApexPlotOptions,
  ChartComponent,
} from 'ng-apexcharts';

export interface PieChartOptions {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  title: ApexTitleSubtitle;
  labels: string[];
  legend: ApexLegend;
  responsive: ApexResponsive[];
  dataLabels: ApexDataLabels;
  colors: string[];
  plotOptions: ApexPlotOptions;
}

@Component({
  selector: 'app-copilot-example',
  standalone: true,
  imports: [CommonModule, ChartComponent],
  template: `
    <div class="chart-container">
      <h2 class="text-xl font-bold mb-2 text-center">3.4 — Copilot Example: Comparación de Turnos</h2>
      <p class="text-sm text-gray-600 mb-4 text-center px-4">
        Tonelaje total del turno actual vs turno previo, con insight heurístico generado automáticamente.
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Gráfico PIE -->
        <div class="flex justify-center">
          @if (pieChartOptions) {
            <apx-chart
              #pieChart
              [series]="pieChartOptions.series"
              [chart]="pieChartOptions.chart"
              [labels]="pieChartOptions.labels"
              [title]="pieChartOptions.title"
              [legend]="pieChartOptions.legend"
              [responsive]="pieChartOptions.responsive"
              [dataLabels]="pieChartOptions.dataLabels"
              [colors]="pieChartOptions.colors"
              [plotOptions]="pieChartOptions.plotOptions"
            ></apx-chart>
          }
        </div>

        <!-- Insight Panel -->
        <div class="flex flex-col justify-center">
          <!-- KPI Cards -->
          <div class="grid grid-cols-2 gap-3 mb-4">
            <div class="bg-blue-50 rounded-lg p-4 text-center">
              <p class="text-xs text-blue-600 uppercase font-semibold">Turno Actual</p>
              <p class="text-2xl font-bold text-blue-800">{{ totalAct | number:'1.0-0':'es' }}</p>
              <p class="text-xs text-blue-500">toneladas</p>
            </div>
            <div class="bg-amber-50 rounded-lg p-4 text-center">
              <p class="text-xs text-amber-600 uppercase font-semibold">Turno Previo</p>
              <p class="text-2xl font-bold text-amber-800">{{ totalPrev | number:'1.0-0':'es' }}</p>
              <p class="text-xs text-amber-500">toneladas</p>
            </div>
            <div class="rounded-lg p-4 text-center" [class]="diffTons >= 0 ? 'bg-green-50' : 'bg-red-50'">
              <p class="text-xs uppercase font-semibold" [class]="diffTons >= 0 ? 'text-green-600' : 'text-red-600'">
                Diferencia
              </p>
              <p class="text-2xl font-bold" [class]="diffTons >= 0 ? 'text-green-800' : 'text-red-800'">
                {{ diffTons >= 0 ? '+' : '' }}{{ diffTons | number:'1.0-0':'es' }}
              </p>
              <p class="text-xs" [class]="diffTons >= 0 ? 'text-green-500' : 'text-red-500'">toneladas</p>
            </div>
            <div class="rounded-lg p-4 text-center" [class]="diffPct >= 0 ? 'bg-green-50' : 'bg-red-50'">
              <p class="text-xs uppercase font-semibold" [class]="diffPct >= 0 ? 'text-green-600' : 'text-red-600'">
                Variación
              </p>
              <p class="text-2xl font-bold" [class]="diffPct >= 0 ? 'text-green-800' : 'text-red-800'">
                {{ diffPct >= 0 ? '+' : '' }}{{ diffPct | number:'1.1-1':'es' }}%
              </p>
              <p class="text-xs" [class]="diffPct >= 0 ? 'text-green-500' : 'text-red-500'">porcentaje</p>
            </div>
          </div>

          <!-- Insight generado heurísticamente -->
          <div class="bg-purple-50 border-l-4 border-purple-500 p-4 rounded">
            <div class="flex items-center gap-2 mb-2">
              <span class="text-purple-600 text-lg">🤖</span>
              <h3 class="font-semibold text-purple-800">Insight Generado</h3>
            </div>
            <p class="text-sm text-purple-900 leading-relaxed">{{ insight }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .chart-container {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      margin-bottom: 24px;
    }
  `,
})
export class CopilotExampleComponent implements OnInit {
  @ViewChild('pieChart') pieChart!: ChartComponent;

  pieChartOptions: PieChartOptions | null = null;
  insight = '';
  totalAct = 0;
  totalPrev = 0;
  diffTons = 0;
  diffPct = 0;

  private readonly productionService = inject(ProductionService);

  ngOnInit(): void {
    forkJoin({
      act: this.productionService.getProductionAct(),
      prev: this.productionService.getProductionPrev(),
    }).subscribe(({ act, prev }) => {
      this.buildView(act, prev);
    });
  }

  private buildView(actData: ProductionRecord[], prevData: ProductionRecord[]): void {
    this.totalAct = actData.reduce((sum, r) => sum + r.tons, 0);
    this.totalPrev = prevData.reduce((sum, r) => sum + r.tons, 0);
    this.diffTons = this.totalAct - this.totalPrev;
    this.diffPct = this.totalPrev > 0 ? (this.diffTons / this.totalPrev) * 100 : 0;

    this.pieChartOptions = {
      series: [Math.round(this.totalAct), Math.round(this.totalPrev)],
      chart: {
        type: 'donut',
        height: 380,
      },
      labels: ['Turno Actual', 'Turno Previo'],
      title: {
        text: 'Distribución de Tonelaje por Turno',
        align: 'center',
        style: { fontSize: '15px' },
      },
      legend: {
        position: 'bottom',
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: { width: 280 },
            legend: { position: 'bottom' },
          },
        },
      ],
      dataLabels: {
        enabled: true,
        formatter: (val: number) => `${val.toFixed(1)}%`,
      },
      colors: ['#3b82f6', '#f59e0b'],
      plotOptions: {
        pie: {
          donut: {
            size: '55%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total',
                formatter: () => `${Math.round(this.totalAct + this.totalPrev).toLocaleString('es-PE')} t`,
              },
            },
          },
        },
      },
    };

    // Generar insight heurístico
    this.insight = this.generateInsight(actData, prevData);
  }

  private generateInsight(actData: ProductionRecord[], prevData: ProductionRecord[]): string {
    const parts: string[] = [];

    // 1. Comparación general
    const absDiff = Math.abs(this.diffTons);
    const absPct = Math.abs(this.diffPct);
    if (this.diffTons > 0) {
      parts.push(
        `El turno actual registra un incremento de ${Math.round(absDiff).toLocaleString('es-PE')} toneladas (+${absPct.toFixed(1)}%) respecto al turno previo.`
      );
    } else if (this.diffTons < 0) {
      parts.push(
        `El turno actual muestra una reducción de ${Math.round(absDiff).toLocaleString('es-PE')} toneladas (-${absPct.toFixed(1)}%) frente al turno previo.`
      );
    } else {
      parts.push('Ambos turnos presentan un tonelaje equivalente.');
    }

    // 2. Número de viajes
    parts.push(
      `Se realizaron ${actData.length} viajes en el turno actual vs ${prevData.length} en el previo.`
    );

    // 3. Material predominante turno actual
    const materialMap: Record<string, number> = {};
    for (const r of actData) {
      materialMap[r.dim_name_material] = (materialMap[r.dim_name_material] || 0) + r.tons;
    }
    const topMaterial = Object.entries(materialMap).sort((a, b) => b[1] - a[1])[0];
    if (topMaterial) {
      parts.push(
        `El material con mayor tonelaje en el turno actual es "${topMaterial[0]}" con ${Math.round(topMaterial[1]).toLocaleString('es-PE')} toneladas.`
      );
    }

    // 4. Hora más productiva
    const hourMap: Record<number, number> = {};
    for (const r of actData) {
      hourMap[r.relativehour] = (hourMap[r.relativehour] || 0) + r.tons;
    }
    const topHour = Object.entries(hourMap).sort((a, b) => b[1] - a[1])[0];
    if (topHour) {
      parts.push(
        `La hora relativa más productiva del turno actual fue la hora ${topHour[0]} con ${Math.round(Number(topHour[1])).toLocaleString('es-PE')} toneladas.`
      );
    }

    // 5. Recomendación
    if (this.diffPct < -10) {
      parts.push('⚠️ Se recomienda revisar la operación del turno actual dado el descenso significativo.');
    } else if (this.diffPct > 10) {
      parts.push('✅ El rendimiento del turno actual es superior al promedio del turno previo.');
    }

    return parts.join(' ');
  }
}

