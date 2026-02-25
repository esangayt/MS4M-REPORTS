import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {HttpClient} from '@angular/common/http';
import {rxResource} from '@angular/core/rxjs-interop';
import {MatSlideToggle} from '@angular/material/slide-toggle';


interface user {
  id: number;
  name: string;
  username: string;
  email: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatSlideToggle],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('angular21');

  private http = inject(HttpClient);
  userId = signal<number>(1)


  userResource = rxResource<user, number>({
    params: () => this.userId(),
    stream: ({ params }) => {
      return this.http.get<user>(`https://jsonplaceholder.typicode.com/users/${params}`);
    }
  });
}
