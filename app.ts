import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CatalogoComponent } from '../app/Components/catalogo.component/catalogo.component';
import { CarritoComponent } from '../app/Components/carrito.component/carrito.component';
import { PagoComponent } from "../app/Components/pago/pago";
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
   imports: [RouterOutlet, CatalogoComponent, CarritoComponent, PagoComponent, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('VentaPeluches');
}
