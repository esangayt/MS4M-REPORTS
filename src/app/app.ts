import { Component, signal } from '@angular/core';
import { ListaViajesComponent } from './components/lista-viajes/lista-viajes.component';
import { ReporteTonelajeComponent } from './components/reporte-tonelaje/reporte-tonelaje.component';
import { DiferenciaTonelajeComponent } from './components/diferencia-tonelaje/diferencia-tonelaje.component';
import { CopilotExampleComponent } from './components/copilot-example/copilot-example.component';

@Component({
  selector: 'app-root',
  imports: [ListaViajesComponent, ReporteTonelajeComponent, DiferenciaTonelajeComponent, CopilotExampleComponent, ReporteTonelajeComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  activeTab = signal<string>('lista-viajes');

  tabs = [
    { id: 'lista-viajes', label: '3.1 — Tonelaje por Equipo de Carga' },
    { id: 'reporte-tonelaje', label: '3.2 — Tonelaje por Material/Hora' },
    { id: 'diferencia', label: '3.3 — Diferencia de Tonelaje' },
    { id: 'copilot', label: '3.4 — Copilot Insight' },
  ];
}
