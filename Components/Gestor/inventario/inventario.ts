import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Producto } from '../../../Models/Producto';
import { ProductoService } from '../../../Services/producto.service';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventario.html',
  styleUrls: ['./inventario.css']
})
export class InventarioComponent implements OnInit {

  productos = signal<Producto[]>([]);
  modoEditar = false;
  productoActual: Producto = {
    id: 0,
    nombre: '',
    descripcion: '',
    precio: 0,
    imagen: '',
    stock: 0
  };

  constructor(private productoService: ProductoService) {}

  async ngOnInit() {
    await this.cargarProductos();
  }

  async cargarProductos() {
    const data = await this.productoService.getProductos();
    this.productos.set(data);
  }

  nuevoProducto() {
    this.modoEditar = false;
    this.productoActual = {
      id: 0,
      nombre: '',
      descripcion: '',
      precio: 0,
      imagen: '',
      stock: 0
    };
  }

  editar(producto: Producto) {
    this.modoEditar = true;
    this.productoActual = { ...producto };
  }

  async guardar() {

  if (
    !this.productoActual.nombre ||
    this.productoActual.nombre.trim() === '' ||
    !this.productoActual.precio ||
    this.productoActual.precio <= 0 ||
    !this.productoActual.descripcion ||
    this.productoActual.descripcion === ''
  ) {
    alert('Por favor llena todos los campos');
    return;
  }


  if (this.modoEditar) {
    await this.productoService.updateProducto(this.productoActual);
  } else {
    await this.productoService.createProducto(this.productoActual);
  }

  await this.cargarProductos();
  this.nuevoProducto();
}


  async eliminar(id: number) {
    if (!confirm('¿Deseas eliminar este producto?')) return;

    await this.productoService.deleteProducto(id);
    await this.cargarProductos();
  }

  async aumentarStock(producto: Producto) {
  const nuevoValor = producto.stock + 1;

  await this.productoService.updateProducto({
    ...producto,
    stock: nuevoValor
  });

  await this.cargarProductos();
}

async disminuirStock(producto: Producto) {
  if (producto.stock === 0) return;

  const nuevoValor = producto.stock - 1;

  await this.productoService.updateProducto({
    ...producto,
    stock: nuevoValor
  });

  await this.cargarProductos();
}

}
