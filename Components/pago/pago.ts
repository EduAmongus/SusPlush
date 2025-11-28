import { Component, AfterViewInit, computed, effect } from '@angular/core';
import { CarritoService } from '../../Services/carrito.service';

@Component({
  selector: 'app-pago',
  templateUrl: './pago.html',
  styleUrls: ['./pago.css']
})
export class PagoComponent implements AfterViewInit {
  total = computed(() => this.carritoService.total());

  constructor(private carritoService: CarritoService) {

  this.prepararCarrito();

  effect(() => {
    const totalActual = this.total();
    if (typeof window !== 'undefined' && totalActual > 0) {
      this.renderOrUpdatePayPalButton(totalActual);
    }
  });
}


  ngAfterViewInit(): void {}

  renderOrUpdatePayPalButton(total: number) {
    const paypal = (window as any).paypal;
    if (!paypal) return;

    const container = document.getElementById('paypal-button-container');
    if (container) container.innerHTML = ''; // Evitar duplicados

    paypal.Buttons({
      createOrder: (data: any, actions: any) => {
        return actions.order.create({
          purchase_units: [{ amount: { value: total.toFixed(2) } }]
        });
      },
onApprove: async (data: any, actions: any) => {
  this.carritoService.generarRecibo();
  return actions.order.capture().then(async (details: any) => {
    try {
      const items = this.carritoService.getItemsForBackend(); // ya lo tienes
      const id_carrito = this.carritoService.getCarritoId ? this.carritoService.getCarritoId() : null; // asegúrate de proveer esto en el servicio
      const resp = await fetch('http://localhost:4000/api/pago/completar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, paypal_details: details, id_carrito })
      });

      const json = await resp.json();

      if (!resp.ok) {
        alert('Error al completar la compra: ' + (json.message || JSON.stringify(json)));
      } else {
        alert('Compra registrada correctamente en el servidor.');
        this.carritoService.vaciar();
      }
    } catch (err) {
      console.error('Error comunicándose con el servidor:', err);
      alert('Error en la comunicación con el servidor.');
    }
  });
},

      onError: (err: any) => {
        console.error('Error en el proceso de pago:', err);
      }
    }).render('#paypal-button-container');
  }

async prepararCarrito() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!user?.id_usuario) {
    console.error("No se encuentra usuario logueado");
    return;
  }

  await this.carritoService.crearCarritoEnServidor(user.id_usuario);
}


}
