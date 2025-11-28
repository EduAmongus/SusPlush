import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarritoService } from '../../Services/carrito.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css']
})
export class CarritoComponent {
  constructor(public carritoService: CarritoService) {}

  generarRecibo() {
    this.carritoService.generarRecibo();
  }
}
