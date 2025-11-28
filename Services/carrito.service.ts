import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Producto } from '../Models/Producto';
import { saveAs } from 'file-saver';

interface ItemCarrito extends Producto {
  cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private productosSignal = signal<ItemCarrito[]>([]);
  productos = this.productosSignal.asReadonly();

  private idCarritoSignal = signal<number | null>(null);

  constructor(@Inject(PLATFORM_ID) private platformId: any) {

  }

  async cargarCarritoUsuario(id_usuario: number) {

    if (isPlatformBrowser(this.platformId)) {
      const local = localStorage.getItem(`carrito_${id_usuario}`);
      if (local) {
        try {
          const obj = JSON.parse(local);
          this.idCarritoSignal.set(obj.id_carrito);
          await this.cargarItemsDesdeBackend(obj.id_carrito);
          return obj.id_carrito;
        } catch {}
      }
    }

    const resp = await fetch(`http://localhost:4000/api/carrito/usuario/${id_usuario}`);
    const carrito = await resp.json();

    if (carrito) {
      this.idCarritoSignal.set(carrito.id_carrito);

      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem(
          `carrito_${id_usuario}`,
          JSON.stringify({ id_carrito: carrito.id_carrito })
        );
      }

      await this.cargarItemsDesdeBackend(carrito.id_carrito);
      return carrito.id_carrito;
    }

    return await this.crearCarritoEnServidor(id_usuario);
  }

  async crearCarritoEnServidor(id_usuario: number) {
    const resp = await fetch("http://localhost:4000/api/carrito/crear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_usuario })
    });

    const data = await resp.json();

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(
        `carrito_${id_usuario}`,
        JSON.stringify({ id_carrito: data.id_carrito })
      );
    }

    this.idCarritoSignal.set(data.id_carrito);
    return data.id_carrito;
  }

  getCarritoId(): number | null {
    return this.idCarritoSignal();
  }

  private async guardarItemBackend(producto: Producto, cantidad: number) {
    const id_carrito = this.getCarritoId();
    if (!id_carrito) return;

    await fetch("http://localhost:4000/api/carrito/agregar-item", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_carrito,
        id_producto: producto.id,
        cantidad,
        precio_unitario: (producto.precio * 1.16)
      })
    });
  }

  async cargarItemsDesdeBackend(id_carrito: number) {
    const resp = await fetch(`http://localhost:4000/api/carrito/${id_carrito}/items`);
    const items = await resp.json();

    this.productosSignal.set(
      items.map((i: any) => ({
        id: i.id_producto,
        nombre: i.nombre,
        precio: i.precio_unitario,
        imagen: i.imagen,
        stock: 999,
        cantidad: i.cantidad
      }))
    );
  }

  agregar(producto: Producto, cantidad: number = 1) {
    this.guardarItemBackend(producto, cantidad);

    const lista = [...this.productosSignal()];
    const index = lista.findIndex(p => p.id === producto.id);

    if (index !== -1) {
      lista[index].cantidad += cantidad;
    } else {
      lista.push({ ...producto, cantidad });
    }

    this.productosSignal.set(lista);

    alert("Producto añadido");
  }

  existeEnCarrito(id_producto: number): boolean {
  return this.productosSignal().some(p => p.id === id_producto);
}

  async actualizarCantidad(id: number, cantidad: number) {
    if (cantidad <= 0) {
      this.quitar(id);
      return;
    }

    const id_carrito = this.getCarritoId();
    if (!id_carrito) return;

    await fetch("http://localhost:4000/api/carrito/agregar-item", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_carrito,
        id_producto: id,
        cantidad,
        precio_unitario: 0
      })
    });

    const lista = [...this.productosSignal()];
    const index = lista.findIndex(p => p.id === id);
    if (index !== -1) {
      lista[index].cantidad = cantidad;
      this.productosSignal.set(lista);
    }
  }

  async quitar(id: number) {
    const id_carrito = this.getCarritoId();
    if (!id_carrito) return;

    await fetch(`http://localhost:4000/api/carrito/item/${id}`, {
      method: "DELETE"
    });

    this.productosSignal.set(
      this.productosSignal().filter(p => p.id !== id)
    );
  }

  total() {
       return this.productosSignal().reduce((acc, p) => (acc + (p.precio +(p.precio*.16)) * p.cantidad) , 0);
  }

  getItemsForBackend() {
    return this.productosSignal().map(p => ({
      id_producto: p.id,
      cantidad: p.cantidad
    }));
  }

  generarRecibo() {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<purchase>\n  <items>\n`;
    this.productosSignal().forEach((p) => {
      xml += `    <item>\n`;
      xml += `      <id>${p.id}</id>\n`;
      xml += `      <name>${p.nombre}</name>\n`;
      xml += `      <quantity>${p.cantidad}</quantity>\n`;
      xml += `      <price>${p.precio.toFixed(2)}</price>\n`;
      xml += `<IVA> ${(p.precio*.16).toFixed(2)} </IVA>`;
      xml += `      <subtotal>${(p.precio * p.cantidad).toFixed(2)}</subtotal>\n`;
      xml += `    </item>\n`;
    });

    xml += `  </items>\n  <total>${this.total().toFixed(2)}</total>\n</purchase>`;

    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    saveAs(blob, `recibo_${Date.now()}.xml`);
  }

  vaciar() {
    this.productosSignal.set([]);
    const user = localStorage.getItem('user');

    if (user && isPlatformBrowser(this.platformId)) {
      const u = JSON.parse(user);
      localStorage.removeItem(`carrito_${u.id_usuario}`);
    }

    this.idCarritoSignal.set(null);
  }
}
