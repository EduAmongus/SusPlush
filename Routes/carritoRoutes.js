import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/:id", async (req, res) => {
  const [rows] = await db.query(
    "SELECT * FROM carrito WHERE id_carrito = ?",
    [req.params.id]
  );
  res.json(rows[0]);
});

router.post("/crear", async (req, res) => {
  try {
    const { id_usuario } = req.body;

    if (!id_usuario) {
      return res.status(400).json({ message: "Falta id_usuario" });
    }

    const [result] = await db.query(
      "INSERT INTO carrito (id_usuario, estado, total) VALUES (?, 'pendiente', 0)",
      [id_usuario]
    );

    res.json({ id_carrito: result.insertId });
  } catch (error) {
    console.error("Error creando carrito:", error);
    res.status(500).json({ message: "Error creando carrito" });
  }
});

router.get("/usuario/:id_usuario", async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const [rows] = await db.query(
      `SELECT *
       FROM carrito
       WHERE id_usuario = ? AND estado = 'pendiente'
       ORDER BY id_carrito DESC
       LIMIT 1`,
      [id_usuario]
    );

    res.json(rows[0] || null);
  } catch (error) {
    console.error("Error obteniendo carrito por usuario:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

router.post("/agregar-item", async (req, res) => {
  try {
    const { id_carrito, id_producto, cantidad, precio_unitario } = req.body;

    if (!id_carrito || !id_producto || !cantidad) {
      return res.status(400).json({ message: "Datos incompletos" });
    }

    const [existente] = await db.query(
      "SELECT * FROM carrito_detalle WHERE id_carrito = ? AND id_producto = ?",
      [id_carrito, id_producto]
    );

    if (existente.length > 0) {
      await db.query(
        "UPDATE carrito_detalle SET cantidad = cantidad + ? WHERE id_detalle = ?",
        [cantidad, existente[0].id_detalle]
      );
    } else {
      await db.query(
        "INSERT INTO carrito_detalle (id_carrito, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)",
        [id_carrito, id_producto, cantidad, precio_unitario]
      );
    }

    await db.query(
      `UPDATE carrito SET total = (
        SELECT SUM(cantidad * precio_unitario)
        FROM carrito_detalle
        WHERE id_carrito = ?
      ) WHERE id_carrito = ?`,
      [id_carrito, id_carrito]
    );

    res.json({ message: "Item agregado" });

  } catch (error) {
    console.error("Error agregando item:", error);
    res.status(500).json({ message: "Error agregando item" });
  }
});

router.get("/:id_carrito/items", async (req, res) => {
  try {
    const { id_carrito } = req.params;

    const [rows] = await db.query(
      `SELECT d.*, p.nombre, p.precio, p.imagen
       FROM carrito_detalle d
       JOIN productos p ON p.id = d.id_producto
       WHERE d.id_carrito = ?`,
      [id_carrito]
    );

    res.json(rows);
  } catch (error) {
    console.error("Error obteniendo items:", error);
    res.status(500).json({ message: "Error obteniendo items" });
  }
});

router.delete("/item/:id_detalle", async (req, res) => {
  try {
    const { id_detalle } = req.params;

    await db.query("DELETE FROM carrito_detalle WHERE id_detalle = ?", [
      id_detalle,
    ]);

    res.json({ message: "Item eliminado" });
  } catch (error) {
    console.error("Error eliminando item:", error);
    res.status(500).json({ message: "Error eliminando item" });
  }
});

export default router;
