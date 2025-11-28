import dbModule from '../db.js';
const pool = dbModule?.default || dbModule;

export async function findByEmail(correo) {
  const [rows] = await pool.execute(
    'SELECT * FROM usuarios WHERE correo = ? LIMIT 1',
    [correo]
  );
  return rows[0] || null;
}

export async function createUser({ nombre, correo, contraseña, tipo_usuario }) {
  const [result] = await pool.execute(
    'INSERT INTO usuarios (nombre, correo, contraseña, tipo_usuario) VALUES (?, ?, ?, ?)',
    [nombre, correo, contraseña, tipo_usuario || 'Comprador']
  );
  return result.insertId;
}

export async function saveResetToken(id_usuario, token, expires) {
  await pool.execute(
    'UPDATE usuarios SET reset_token = ?, reset_expires = ? WHERE id_usuario = ?',
    [token, expires, id_usuario]
  );
}

export async function updatePassword(id_usuario, hashedPassword) {
  await pool.execute(
    'UPDATE usuarios SET contraseña = ? WHERE id_usuario = ?',
    [hashedPassword, id_usuario]
  );
}

export async function clearResetToken(id_usuario) {
  await pool.execute(
    'UPDATE usuarios SET reset_token = NULL, reset_expires = NULL WHERE id_usuario = ?',
    [id_usuario]
  );
}

export default {
  findByEmail,
  createUser,
  saveResetToken,
  updatePassword,
  clearResetToken
};
