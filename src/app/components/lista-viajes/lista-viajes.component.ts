import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  ChartComponent,
} from 'ng-apexcharts';

export interface GroupedBarChartOptions {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  legend: ApexLegend;
  tooltip: ApexTooltip;
}

@Component({
  selector: 'app-lista-viajes',
  standalone: true,
  imports: [CommonModule, ChartComponent],
  template: `
    <div class="chart-container">
      <h2 class="text-xl font-bold mb-2 text-center">3.1 — Tonelaje por Equipo de Carga a Zona de Descarga</h2>
      <p class="text-sm text-gray-600 mb-4 text-center px-4">
        Suma de tonelaje que llega a cada zona de descarga, agrupado por equipo de carga (productionact.json).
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
        ></apx-chart>
      }

    </div>
  `
})
export class ListaViajesComponent implements OnInit {
  @ViewChild('chart') chart!: ChartComponent;

  chartOptions: GroupedBarChartOptions | null = null;

  private readonly productionService = inject(ProductionService);

  ngOnInit(): void {
    this.productionService.getProductionAct().subscribe((data) => {
      this.buildChart(data);
    });
  }

  private buildChart(data: ProductionRecord[]): void {
    const grouped: Record<string, Record<string, number>> = {};
    const loadingEquipments = new Set<string>();

    for (const record of data) {
      const dump = record.locationdump;
      const loader = record.loadingequipmentname;
      loadingEquipments.add(loader);

      if (!grouped[dump]) {
        grouped[dump] = {};
      }
      grouped[dump][loader] = (grouped[dump][loader] || 0) + record.tons;
    }

    const dumpZones = Object.keys(grouped).sort();
    const loaders = Array.from(loadingEquipments).sort();

    console.log(dumpZones)
    console.log(loaders)
    console.log(grouped)

    const series: ApexAxisChartSeries = loaders.map((loader) => ({
      name: loader,
      data: dumpZones.map((zone) => Math.round((grouped[zone][loader] || 0) * 100) / 100),
    }));

    this.chartOptions = {
      series,
      chart: {
        type: 'bar',
        height: 450,
        toolbar: { show: true },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '70%',
        },
      },
      dataLabels: {
        enabled: false,
      },
      xaxis: {
        categories: dumpZones,
        title: { text: 'Zona de Descarga' },
        labels: {
          rotate: -45,
          style: { fontSize: '11px' },
        },
      },
      yaxis: {
        title: { text: 'Tonelaje (tons)' },
        labels: {
          formatter: (val: number) => val.toLocaleString('es-PE'),
        },
      },
      title: {
        text: 'Tonelaje por Equipo de Carga y Zona de Descarga',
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
    };
  }
}

