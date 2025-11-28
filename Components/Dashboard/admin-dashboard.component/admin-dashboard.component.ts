import { Component } from '@angular/core';
import { AuthService } from '../../../Services/auth.service';
import { NgIf } from '@angular/common';
import { CatalogoComponent } from '../../catalogo.component/catalogo.component';
import { CarritoComponent } from '../../carrito.component/carrito.component';
import { PagoComponent } from '../../pago/pago';
import { InventarioComponent } from '../../Gestor/inventario/inventario';
import { HistorialComprasComponent } from '../../historial-compras/historial-compras';
import { PopupComponent } from '../popup.component/popup.component';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    NgIf,
    CatalogoComponent,
    CarritoComponent,
    PagoComponent,
    InventarioComponent,
    HistorialComprasComponent,
    PopupComponent
  ],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent {
  user: any;

  mostrarInventario = false;
  mostrarCarrito = false;
  mostrarHistorial = false;

  showAviso = false;
  showTerminos = false;
  avisoContenido = '';
  terminosContenido = '';

  constructor(public auth: AuthService, private http: HttpClient) {
    this.user = this.auth.getUser();
  }

  toggleInventario() {
    if(this.mostrarInventario==false){
    this.mostrarInventario = true;
    this.mostrarCarrito = false;
    this.mostrarHistorial = false;
  }
  else{
    this.mostrarInventario = false;
  }
  }

  toggleCarrito() {
    if(this.mostrarCarrito==false){
    this.mostrarInventario = false;
    this.mostrarCarrito = true;
    this.mostrarHistorial = false;
  }
  else
    this.mostrarCarrito = false;
  }

  toggleHistorial() {
    this.mostrarInventario = false;
    this.mostrarCarrito = false;
    this.mostrarHistorial = true;
  }


  abrirAviso() {
    this.http
      .get('assets/texto/aviso de privacidad.txt', { responseType: 'text' })
      .subscribe(data => {
        this.avisoContenido = data;
        this.showAviso = true;
      });
  }

  abrirTerminos() {
    this.http
      .get('assets/texto/terminos y condiciones.txt', { responseType: 'text' })
      .subscribe(data => {
        this.terminosContenido = data;
        this.showTerminos = true;
      });
  }
}
