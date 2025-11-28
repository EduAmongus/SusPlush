import db from '../db.js';

export async function obtenerProductos(req, res) {
  const [rows] = await db.query("SELECT * FROM productos");
  res.json(rows);
}

export async function crearProducto(req, res) {
  const { nombre, descripcion, precio, imagen, stock } = req.body;
  await db.query(
    "INSERT INTO productos (nombre, descripcion, precio, imagen, stock) VALUES (?, ?, ?, ?, ?)",
    [nombre, descripcion, precio, imagen, stock]
  );
  res.json({ message: "Producto agregado" });
}

export async function actualizarProducto(req, res) {
  const { id } = req.params;
  const { nombre, descripcion, precio, imagen, stock } = req.body;

  await db.query(
    "UPDATE productos SET nombre=?, descripcion=?, precio=?, imagen=?, stock=? WHERE id=?",
    [nombre, descripcion, precio, imagen, stock, id]
  );

  res.json({ message: "Producto actualizado" });
}

export async function eliminarProducto(req, res) {
  const { id } = req.params;
  await db.query("DELETE FROM productos WHERE id=?", [id]);
  res.json({ message: "Producto eliminado" });
}

export async function buscarProductos(req, res) {
  const { q } = req.query;

  if (!q) {
    return res.json([]);
  }

  const query = `
    SELECT * FROM productos
    WHERE nombre LIKE ? OR precio = ?
  `;

  const [rows] = await db.query(query, [`%${q}%`, q]);

  res.json(rows);
}
