import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPublica } from '../api';
import { useAuth } from '../AuthContext';
import { useNotification } from '../NotificationContext';
import ThemeToggle from './ThemeToggle';
import PasswordChangeModal from './PasswordChangeModal';
import './Login.css';

export default function Login() {
  const [rol, setRol] = useState('Estudiante');
  const [loginInput, setLoginInput] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [cambio, setCambio] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { notify } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const data = await apiPublica('/usuarios/login', {
        method: 'POST',
        body: { rol, login: loginInput.trim(), contrasena },
      });
      if (data.passwordChangeRequired) {
        setCambio({ token: data.token, expira: data.tempPasswordExpires });
        notify(data.message || 'Debe cambiar su contraseña temporal', 'warning');
        return;
      }
      login(data.token);
      navigate('/dashboard');
    } catch (err) {
      if (err.status === 401 || err.status === 404) {
        setError('Credenciales incorrectas. Por favor, verifica tu usuario y contraseña.');
      } else if (!err.status) {
        setError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
      } else {
        setError(err.message || 'No se pudo iniciar sesión. Inténtalo nuevamente.');
      }
    } finally {
      setEnviando(false);
    }
  };

  const alCambiarPassword = (exito) => {
    setCambio(null);
    if (exito) {
      setLoginInput('');
      setContrasena('');
      notify('Contraseña actualizada correctamente. Ya puede iniciar sesión con su nueva contraseña.', 'success', 5000);
    }
  };

  return (
    <>
      <div className="login-bg-modern">
        <div className="theme-toggle-login">
          <ThemeToggle />
        </div>
        <div className="login-container-modern">
          <div className="login-header-modern">
            <img src="/logo_institucion.png" alt="Logo Institución" className="login-logo-img" />
            <h2 className="login-titulo-dorado">I.E.S. Micaela Bastidas Puyucahua</h2>
            <p className="login-subtitle-modern">Accede a tu panel de control</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group-modern">
              <label htmlFor="rol-select">SELECCIONAR ROL:</label>
              <select
                id="rol-select"
                value={rol}
                onChange={(e) => setRol(e.target.value)}
                className="select-modern"
              >
                <option value="Admin">🛠️ Admin</option>
                <option value="Docente">👨‍🏫 Docente</option>
                <option value="Estudiante">👨‍🎓 Estudiante</option>
                <option value="Padre">👨‍👩‍👧 Padre</option>
              </select>
            </div>

            <div className="form-group-modern">
              <label htmlFor="login-usuario">USUARIO O CORREO:</label>
              <input
                id="login-usuario"
                type="text"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="Ingresa tu usuario o correo"
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group-modern">
              <label htmlFor="login-clave">CONTRASEÑA:</label>
              <input
                id="login-clave"
                type="password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>

            {error && <div className="error-modern">{error}</div>}

            <button type="submit" className="login-btn-dorado" disabled={enviando}>
              {enviando ? 'Ingresando…' : 'Iniciar Sesión'}
            </button>
          </form>
        </div>
      </div>

      {cambio && <PasswordChangeModal token={cambio.token} expira={cambio.expira} onClose={alCambiarPassword} />}
    </>
  );
}