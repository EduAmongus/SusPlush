export interface User {
  id_usuario?: number;
  nombre: string;
  correo: string;
  tipo_usuario?: 'Administrador' | 'Comprador' | string;
  contraseña?: string;
}
