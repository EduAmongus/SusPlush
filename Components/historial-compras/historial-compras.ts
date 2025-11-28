import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../Services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-historial-compras',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './historial-compras.html',
  styleUrls: ['./historial-compras.css']
})
export class HistorialComprasComponent implements OnInit {

  historiales: any[] = [];
  loading = false;
  error: string | null = null;

  mostrarPopup = false;
  pagoSeleccionado: any = null;

  facturaForm = {
    rfc: '',
    razonSocial: '',
    cp: '',
    uso: 'G03'
  };

  constructor(private http: HttpClient, private auth: AuthService) {}

  ngOnInit(): void {
    this.cargarHistorial();
  }

  cargarHistorial() {
    const user = this.auth.getUser();
    if (!user?.id_usuario) {
      this.error = 'No se encontró usuario logueado.';
      return;
    }

    this.loading = true;
    this.http.get<any[]>(`http://localhost:4000/api/pago/historial/usuario/${user.id_usuario}`)
      .subscribe({
        next: (res) => {
          this.historiales = res || [];
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.error = 'Error al cargar historial.';
          this.loading = false;
        }
      });
  }

  abrirFacturaPopup(pago: any) {
    this.pagoSeleccionado = pago;
    this.mostrarPopup = true;
  }

  cerrarPopup() {
    this.mostrarPopup = false;
  }

  enviarFactura() {
  if (!this.pagoSeleccionado) return;

  const datos = {
    id_pago: this.pagoSeleccionado.id_pago,
    ...this.facturaForm
  };

  this.http.post(
    "http://localhost:4000/api/facturacion/generar",
    datos,
    { responseType: "blob" }
  )
  .subscribe({
    next: (blob: Blob) => {
      const fileURL = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = fileURL;
      a.download = `factura_${this.pagoSeleccionado.id_pago}.pdf`;
      a.click();
      window.URL.revokeObjectURL(fileURL);

      alert("Factura generada correctamente");
      this.mostrarPopup = false;
    },
    error: (err) => {
      console.error(err);
      alert("Error al generar factura");
    }
  });
}

}
