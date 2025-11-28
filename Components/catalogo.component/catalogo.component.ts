import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Producto } from '../../Models/Producto';
import { ProductoService } from '../../Services/producto.service';
import { CarritoService } from '../../Services/carrito.service';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalogo.component.html',
  styleUrls: ['./catalogo.component.css']
})
export class CatalogoComponent implements OnInit {

  productos$: Observable<Producto[]>;
  terminoBusqueda: string = "";

  constructor(
    private productoService: ProductoService,
    private carritoService: CarritoService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.productos$ = this.productoService.productos$;
  }

  async ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      await this.productoService.loadProductos();
    }
  }

agregarAlCarrito(producto: Producto) {

  if (this.carritoService.existeEnCarrito(producto.id)) {
    alert("Este producto ya está en tu carrito.");
    return;
  }

  if (producto.stock <= 0) {
    alert("Este producto no tiene stock disponible.");
    return;
  }

  this.carritoService.agregar(producto, 1);
}



  buscar() {
    if (!this.terminoBusqueda.trim()) {
      this.productoService.loadProductos();
      return;
    }

    this.productoService.buscarProductos(this.terminoBusqueda)
      .subscribe(res => {
        this.productoService['productosSubject'].next(res);
      });
  }
}
