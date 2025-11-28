import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userModelPkg from '../Models/userModel.js';
import dotenv from 'dotenv';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

dotenv.config();

const userModel = userModelPkg?.default || userModelPkg;
const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev';

let cachedTransporter = null;


async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const testAccount = await nodemailer.createTestAccount();

  cachedTransporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });

  console.log("Nodemailer: Usando cuenta Ethereal.");
  console.log("Cuenta:", testAccount.user);
  console.log("Pass:", testAccount.pass);

  return cachedTransporter;
}

export const login = async (req, res) => {
  try {
    const { correo, contraseña } = req.body;

    if (!correo || !contraseña) {
      return res.status(400).json({ message: 'Correo y contraseña requeridos' });
    }

    const user = await userModel.findByEmail(correo);
    if (!user) return res.status(401).json({ message: 'Credenciales inválidas' });

    const stored = user.contraseña || '';
    let passwordMatches = false;

    if (stored.startsWith('$2')) {
      passwordMatches = await bcrypt.compare(contraseña, stored);
    }

    if (!passwordMatches && stored === contraseña) {
      passwordMatches = true;
    }

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const payload = {
      id_usuario: user.id_usuario,
      nombre: user.nombre,
      correo: user.correo,
      tipo_usuario: user.tipo_usuario
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    res.json({ token, user: payload });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Error interno' });
  }
};

export const register = async (req, res) => {
  try {
    const { nombre, correo, contraseña, tipo_usuario } = req.body;

    if (!nombre || !correo || !contraseña) {
      return res.status(400).json({ message: 'Faltan datos' });
    }

    const exists = await userModel.findByEmail(correo);
    if (exists) {
      return res.status(400).json({ message: 'El correo ya está registrado' });
    }

    const hashed = await bcrypt.hash(contraseña, 10);

    await userModel.createUser({
      nombre,
      correo,
      contraseña: hashed,
      tipo_usuario
    });

    res.json({ message: 'Usuario creado' });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Error interno' });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { correo } = req.body;
    if (!correo) return res.status(400).json({ message: 'Correo requerido' });

    const user = await userModel.findByEmail(correo);
    if (!user) {
      return res.json({ message: 'Si el correo existe, se ha enviado un email con instrucciones.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await userModel.saveResetToken(user.id_usuario, token, expires);

    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/reset-password?token=${token}&email=${encodeURIComponent(correo)}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'no-reply@example.com',
      to: correo,
      subject: 'Restablece tu contraseña',
      text: `Haz clic en el siguiente enlace para restablecer tu contraseña: ${resetLink}\n\nSi no pediste esto, ignora este correo.`,
      html: `<p>Hola ${user.nombre || ''},</p>
             <p>Haz clic en el siguiente enlace para restablecer tu contraseña (válido 1 hora):</p>
             <p><a href="${resetLink}">Restablecer contraseña</a></p>
             <p>Si no pediste esto, ignora este correo.</p>`
    };

    const transporter = await getTransporter();
    const info = await transporter.sendMail(mailOptions);

    if (!process.env.SMTP_HOST) {
      console.log('Email de prueba enviado. Preview URL:', nodemailer.getTestMessageUrl(info));
    }

    res.json({ message: 'Si el correo existe, se ha enviado un email con instrucciones.' });
  } catch (err) {
    console.error('forgotPassword error:', err);
    res.status(500).json({ message: 'Error interno' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, email, nuevaContraseña } = req.body;
    if (!token || !email || !nuevaContraseña) {
      return res.status(400).json({ message: 'Faltan datos' });
    }

    const user = await userModel.findByEmail(email);
    if (!user) return res.status(400).json({ message: 'Token inválido o expirado' });

    const storedToken = user.reset_token;
    const expires = user.reset_expires ? new Date(user.reset_expires) : null;

    if (!storedToken || storedToken !== token || !expires || expires < new Date()) {
      return res.status(400).json({ message: 'Token inválido o expirado' });
    }

    const hashed = await bcrypt.hash(nuevaContraseña, 10);
    await userModel.updatePassword(user.id_usuario, hashed);

    await userModel.clearResetToken(user.id_usuario);

    res.json({ message: 'Contraseña restablecida correctamente' });

  } catch (err) {
    console.error('resetPassword error:', err);
    res.status(500).json({ message: 'Error interno' });
  }
};
