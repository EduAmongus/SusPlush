import express from "express";
import db from "../db.js";
import { completarCompra } from "../Controllers/stockController.js";
const router = express.Router();

router.get("/:id_carrito", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM pagos WHERE id_carrito = ?", [req.params.id_carrito]);
  res.json(rows[0] || null);
});

router.post('/completar', completarCompra);

router.get('/historial/usuario/:id_usuario', async (req, res) => {
  const { id_usuario } = req.params;
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.id_usuario, c.fecha_creacion as fecha_carrito
      FROM pagos p
      JOIN carrito c ON p.id_carrito = c.id_carrito
      WHERE c.id_usuario = ?
      ORDER BY p.fecha_pago DESC
    `, [id_usuario]);
    res.json(rows);
  } catch (err) {
    console.error('Error historial usuario:', err);
    res.status(500).json({ error: 'Error al obtener historial' });
  }
});

export default router;
