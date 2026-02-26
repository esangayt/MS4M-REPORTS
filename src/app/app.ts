import { Component } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { ListaViajesComponent } from './components/lista-viajes/lista-viajes.component';
import { ReporteTonelajeComponent } from './components/reporte-tonelaje/reporte-tonelaje.component';
import { DiferenciaTonelajeComponent } from './components/diferencia-tonelaje/diferencia-tonelaje.component';
import { CopilotExampleComponent } from './components/copilot-example/copilot-example.component';

@Component({
  selector: 'app-root',
  imports: [MatTabsModule, ListaViajesComponent, ReporteTonelajeComponent, DiferenciaTonelajeComponent, CopilotExampleComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
