import { useState } from 'react';
import BrandMark from '../components/BrandMark';
import { Notice } from '../components/AdminUI';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', form);
      const { token, user } = response.data;

      if (user?.role !== 'SuperAdmin') {
        setError('Access denied. SuperAdmin privileges are required to access this portal.');
        return;
      }

      localStorage.setItem('peerpark_admin_token', token);
      localStorage.setItem('peerpark_admin_user', JSON.stringify(user));

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card surface" aria-labelledby="sign-in-title">
        <div className="login-brand"><BrandMark /> PeerPark Admin</div>
        <header>
          <h1 id="sign-in-title">Sign in</h1>
          <p>Manage parking listings, host verifications, and bookings.</p>
        </header>
        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field-group">Email address
            <input className="field" name="email" type="email" autoComplete="username" value={form.email} onChange={handleChange} required />
          </label>
          <label className="field-group">Password
            <input className="field" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} required />
          </label>
          <Notice>{error}</Notice>
          <button type="submit" className="button button-primary" disabled={loading} aria-busy={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
