import express from 'express';
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  buscarProductos
} from '../Controllers/catalogoController.js';

const router = express.Router();

router.get('/productos', obtenerProductos);
router.post('/productos', crearProducto);
router.put('/productos/:id', actualizarProducto);
router.delete('/productos/:id', eliminarProducto);

router.get('/productos/buscar', buscarProductos);

export default router;
