import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ProductionService } from '../../services/production.service';
import { ProductionRecord } from '../../models/production.model';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexYAxis,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexPlotOptions,
  ApexLegend,
  ApexTooltip,
  ApexFill,
  ChartComponent,
} from 'ng-apexcharts';

export interface DiffChartOptions {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  legend: ApexLegend;
  tooltip: ApexTooltip;
  fill: ApexFill;
  colors: string[];
}

@Component({
  selector: 'app-diferencia-tonelaje',
  standalone: true,
  imports: [CommonModule, ChartComponent],
  template: `
    <div class="chart-container">
      <h2 class="text-xl font-bold mb-2 text-center">3.3 — Diferencia de Tonelaje por Hora</h2>
      <p class="text-sm text-gray-600 mb-4 text-center px-4">
        Diferencia de tonelaje entre el turno actual (7am–7pm) y el turno previo (7pm–7am),
        usando relativehour para el match.
      </p>

      @if (chartOptions) {
        <apx-chart
          #chart
          [series]="chartOptions.series"
          [chart]="chartOptions.chart"
          [xaxis]="chartOptions.xaxis"
          [yaxis]="chartOptions.yaxis"
          [title]="chartOptions.title"
          [dataLabels]="chartOptions.dataLabels"
          [plotOptions]="chartOptions.plotOptions"
          [legend]="chartOptions.legend"
          [tooltip]="chartOptions.tooltip"
          [fill]="chartOptions.fill"
          [colors]="chartOptions.colors"
        ></apx-chart>
      }

      @if (summaryData.length > 0) {
        <div class="overflow-x-auto mt-4 mx-4">
          <table class="w-full text-sm border-collapse">
            <thead>
              <tr class="bg-gray-100">
                <th class="p-2 text-left border">Hora Relativa</th>
                <th class="p-2 text-right border">Turno Actual (tons)</th>
                <th class="p-2 text-right border">Turno Previo (tons)</th>
                <th class="p-2 text-right border">Diferencia (tons)</th>
                <th class="p-2 text-right border">Variación %</th>
              </tr>
            </thead>
            <tbody>
              @for (row of summaryData; track row.relativeHour) {
                <tr [class]="row.diff >= 0 ? 'bg-green-50' : 'bg-red-50'">
                  <td class="p-2 border font-semibold">Hora {{ row.relativeHour }}</td>
                  <td class="p-2 border text-right">{{ row.actual | number:'1.1-1':'es' }}</td>
                  <td class="p-2 border text-right">{{ row.prev | number:'1.1-1':'es' }}</td>
                  <td class="p-2 border text-right font-bold"
                      [class.text-green-700]="row.diff >= 0"
                      [class.text-red-700]="row.diff < 0">
                    {{ row.diff >= 0 ? '+' : '' }}{{ row.diff | number:'1.1-1':'es' }}
                  </td>
                  <td class="p-2 border text-right"
                      [class.text-green-700]="row.pct >= 0"
                      [class.text-red-700]="row.pct < 0">
                    {{ row.pct >= 0 ? '+' : '' }}{{ row.pct | number:'1.1-1':'es' }}%
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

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
export class DiferenciaTonelajeComponent implements OnInit {
  @ViewChild('chart') chart!: ChartComponent;

  chartOptions: DiffChartOptions | null = null;
  summaryData: { relativeHour: number; actual: number; prev: number; diff: number; pct: number }[] = [];

  private readonly productionService = inject(ProductionService);

  ngOnInit(): void {
    forkJoin({
      act: this.productionService.getProductionAct(),
      prev: this.productionService.getProductionPrev(),
    }).subscribe(({ act, prev }) => {
      this.buildChart(act, prev);
    });
  }

  private buildChart(actData: ProductionRecord[], prevData: ProductionRecord[]): void {
    const actByHour = this.groupByRelativeHour(actData);
    const prevByHour = this.groupByRelativeHour(prevData);

    const allHours = new Set([...Object.keys(actByHour), ...Object.keys(prevByHour)]);
    const sortedHours = Array.from(allHours).map(Number).sort((a, b) => a - b);

    const categories: string[] = [];
    const actValues: number[] = [];
    const prevValues: number[] = [];
    const diffValues: number[] = [];

    this.summaryData = [];

    for (const hour of sortedHours) {
      const actual = actByHour[hour] || 0;
      const prev = prevByHour[hour] || 0;
      const diff = Math.round((actual - prev) * 100) / 100;
      const pct = prev > 0 ? Math.round(((actual - prev) / prev) * 10000) / 100 : actual > 0 ? 100 : 0;

      categories.push(`Hora ${hour}`);
      actValues.push(Math.round(actual * 100) / 100);
      prevValues.push(Math.round(prev * 100) / 100);
      diffValues.push(diff);

      this.summaryData.push({ relativeHour: hour, actual, prev, diff, pct });
    }


    this.chartOptions = {
      series: [
        { name: 'Turno Actual', data: actValues },
        { name: 'Turno Previo', data: prevValues },
        { name: 'Diferencia', data: diffValues },
      ],
      chart: {
        type: 'bar',
        height: 420,
        toolbar: { show: true },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '65%',
        },
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories,
        title: { text: 'Hora Relativa del Turno' },
      },
      yaxis: {
        title: { text: 'Tonelaje (tons)' },
        labels: {
          formatter: (val: number) => val.toLocaleString('es-PE'),
        },
      },
      title: {
        text: 'Comparación de Tonelaje: Turno Actual vs Previo',
        align: 'center',
        style: { fontSize: '16px' },
      },
      legend: {
        position: 'top',
        horizontalAlign: 'center',
      },
      tooltip: {
        y: {
          formatter: (val: number) => `${val.toLocaleString('es-PE')} tons`,
        },
      },
      fill: { opacity: 1 },
      colors: ['#3b82f6', '#f59e0b', '#6b7280'],
    };
  }

  private groupByRelativeHour(data: ProductionRecord[]): Record<number, number> {
    const result: Record<number, number> = {};
    for (const record of data) {
      const rh = record.relativehour;
      result[rh] = (result[rh] || 0) + record.tons;
    }
    return result;
  }
}

