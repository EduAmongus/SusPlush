import db from '../db.js';

export const completarCompra = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { items, paypal_details, id_carrito, metodo = 'paypal', moneda = 'MXN' } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'No hay items en la solicitud.' });
    }
    if (!id_carrito) {
      return res.status(400).json({ message: 'Falta id_carrito en la solicitud.' });
    }

    await connection.beginTransaction();

    for (const it of items) {
      const [rows] = await connection.execute(
        'SELECT stock FROM productos WHERE id = ? FOR UPDATE',
        [it.id_producto]
      );
      if (rows.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: `Producto ${it.id_producto} no encontrado.` });
      }
      const stock = rows[0].stock;
      if (stock < it.cantidad) {
        await connection.rollback();
        return res.status(400).json({ message: `Stock insuficiente para producto ${it.id_producto}. Disponible: ${stock}` });
      }
    }

    for (const it of items) {
      await connection.execute(
        'UPDATE productos SET stock = stock - ? WHERE id = ?',
        [it.cantidad, it.id_producto]
      );
    }

    let monto = 0.0;
    for (const it of items) {
      const [rows] = await connection.execute('SELECT precio FROM productos WHERE id = ?', [it.id_producto]);
      if (rows.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: `Producto ${it.id_producto} no encontrado al calcular precio.` });
      }
      const precio = parseFloat(rows[0].precio) || 0;
      monto += precio * Number(it.cantidad);
    }
    monto = Number(monto.toFixed(2));

    // 4) Insertar pago en tabla pagos
    const paypal_order_id = paypal_details?.orderID || paypal_details?.id || null;
    const paypal_capture_id = paypal_details?.captureID || (paypal_details?.purchase_units?.[0]?.payments?.captures?.[0]?.id) || null;
    const detallesJson = JSON.stringify(paypal_details || { items });

    const [insertResult] = await connection.execute(
      `INSERT INTO pagos (id_carrito, metodo, estado, paypal_order_id, paypal_capture_id, monto, moneda, detalles)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_carrito, metodo, 'COMPLETED', paypal_order_id, paypal_capture_id, monto, moneda, detallesJson]
    );

    const id_pago = insertResult.insertId;

    // 5) Actualizar carrito: vincular pago y marcar completado/pagado
    await connection.execute(
      `UPDATE carrito SET id_pago = ?, estado = 'completado', fecha_pago = NOW(), estado_pago = 'pagado', total = ?
       WHERE id_carrito = ?`,
      [id_pago, monto, id_carrito]
    );

    await connection.commit();
    return res.json({ message: 'Compra completada y stock + pago registrados correctamente.', id_pago });
  } catch (error) {
    console.error('Error en completarCompra:', error);
    if (connection) await connection.rollback();
    return res.status(500).json({ message: 'Error interno al completar la compra.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};
