import { Router } from "express";
import pool from "../db.js";
import * as PDFKit from "pdfkit";

const router = Router();

router.post("/generar", async (req, res) => {
  const { id_pago, rfc, razonSocial, cp, uso } = req.body;

  try {
    if (!id_pago || !rfc || !razonSocial || !cp || !uso) {
      return res.status(400).json({ error: "Faltan datos" });
    }

    const [pagoRows] = await pool.query(
      "SELECT * FROM pagos WHERE id_pago = ?",
      [id_pago]
    );
    if (pagoRows.length === 0) {
      return res.status(404).json({ error: "Pago no encontrado" });
    }
    const pago = pagoRows[0];

    const [productos] = await pool.query(
      `SELECT cd.cantidad, cd.precio_unitario, p.nombre
       FROM carrito_detalle cd
       JOIN productos p ON p.id = cd.id_producto
       WHERE cd.id_carrito = ?`,
      [pago.id_carrito]
    );

    const subtotal = productos.reduce(
  (acc, p) => acc + p.precio_unitario * p.cantidad,
  0
);

const iva = subtotal * 0.16;
const total = subtotal + iva;


    await pool.query(
      `INSERT INTO facturas (id_pago, rfc, razon_social, cp, uso_cfdi, xml)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rfc=?, razon_social=?, cp=?, uso_cfdi=?`,
      [
        id_pago,
        rfc,
        razonSocial,
        cp,
        uso,
        "PDF_GENERADO",
        rfc,
        razonSocial,
        cp,
        uso
      ]
    );

    const doc = new PDFKit.default({ margin: 40 });
    const chunks = [];
    let finished = false;

    doc.on("data", (c) => chunks.push(c));

    doc.on("end", () => {
      if (finished) return;
      finished = true;
      const pdfBuffer = Buffer.concat(chunks);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=factura_${id_pago}.pdf`
      );
      res.setHeader("Content-Length", pdfBuffer.length);
      res.end(pdfBuffer);
    });

    doc.fontSize(20).text("FACTURA CFDI 4.0 ", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text("EMISOR:");
    doc.text("EMISOR DEMO SA DE CV");
    doc.text("RFC: XAXX010101000");
    doc.text("Régimen Fiscal: 601");
    doc.moveDown();

    doc.fontSize(12).text("RECEPTOR:");
    doc.text(`Razón Social: ${razonSocial}`);
    doc.text(`RFC: ${rfc}`);
    doc.text(`CP: ${cp}`);
    doc.text(`Uso CFDI: ${uso}`);
    doc.moveDown();

    doc.fontSize(14).text("Conceptos").moveDown(0.5);

    productos.forEach((p) => {
      const importe = p.cantidad * p.precio_unitario;
      doc.fontSize(12).text(`Producto: ${p.nombre}`);
      doc.text(`Cantidad: ${p.cantidad}`);
      doc.text(`Precio unitario: $${p.precio_unitario}`);
      doc.text(`Importe: $${importe.toFixed(2)}`);
      doc.moveDown();
    });

    doc.fontSize(14).text("Totales").moveDown(0.5);
    doc.fontSize(12).text(`Subtotal: $${subtotal.toFixed(2)}`);
    doc.text(`IVA 16%: $${iva.toFixed(2)}`);
    doc.text(`TOTAL: $${total.toFixed(2)}`);
    doc.moveDown();

    doc.fontSize(14).text("Timbre Fiscal Digital ");
    doc.fontSize(10).text(`UUID:-${Date.now()}`);
    doc.text(`Fecha Timbrado: ${new Date().toISOString()}`);
    doc.text(`Sello SAT: `);
    doc.moveDown();

    doc.fontSize(12).text("Código QR:").moveDown(0.5);
    doc.rect(doc.x, doc.y, 120, 120).stroke();
    doc.fontSize(8).text("QR", doc.x + 25, doc.y + 50);

    doc.end();
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({ error: "Error generando factura" });
    }
  }
});

export default router;
