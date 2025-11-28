import { HttpClient } from '@angular/common/http';
import { PopupComponent } from '../popup.component/popup.component';
import { CarritoComponent } from '../../carrito.component/carrito.component';
import { Component } from '@angular/core';
import { AuthService } from '../../../Services/auth.service';
import { CatalogoComponent } from '../../catalogo.component/catalogo.component';
import { PagoComponent } from '../../pago/pago';
import { InventarioComponent } from '../../Gestor/inventario/inventario';
import { NgIf } from '@angular/common';
import { HistorialComprasComponent } from '../../historial-compras/historial-compras';

@Component({
  selector: 'app-buyer-dashboard',
  standalone: true,
  imports: [
    NgIf,
    CatalogoComponent,
    CarritoComponent,
    PagoComponent,
    HistorialComprasComponent,
    PopupComponent
  ],
  templateUrl: './buyer-dashboard.component.html'
})
export class BuyerDashboardComponent {
  user: any;

  mostrarCarrito = false;
  mostrarHistorial = false;

  showAviso = false;
  showTerminos = false;
  avisoContenido = '';
  terminosContenido = '';

  constructor(public auth: AuthService, private http: HttpClient) {
    this.user = this.auth.getUser();
  }

  toggleCarrito() {
    if(this.mostrarCarrito==false){
    this.mostrarCarrito = true;
    this.mostrarHistorial = false;
    }
    else
    this.mostrarCarrito = false;
  }

  toggleHistorial() {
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
