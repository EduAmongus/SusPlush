import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, BehaviorSubject } from 'rxjs';
import { Producto } from '../Models/Producto';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private apiUrl = 'http://localhost:4000/api/catalogo/productos';

  private productosSubject = new BehaviorSubject<Producto[]>([]);
  productos$ = this.productosSubject.asObservable();

  constructor(private http: HttpClient) {}

  async loadProductos() {
    const productos = await firstValueFrom(
      this.http.get<Producto[]>(this.apiUrl)
    );
    this.productosSubject.next(productos);
  }

  getProductos(): Promise<Producto[]> {
    return firstValueFrom(this.http.get<Producto[]>(this.apiUrl));
  }

  async createProducto(p: Producto) {
    await firstValueFrom(this.http.post(this.apiUrl, p));
    await this.loadProductos();
  }

  async updateProducto(p: Producto) {
    await firstValueFrom(this.http.put(`${this.apiUrl}/${p.id}`, p));
    await this.loadProductos();
  }

  async deleteProducto(id: number) {
    await firstValueFrom(this.http.delete(`${this.apiUrl}/${id}`));
    await this.loadProductos();
  }

  buscarProductos(termino: string) {
    return this.http.get<Producto[]>(
      `${this.apiUrl}/buscar?q=${termino}`
    );
  }
}

