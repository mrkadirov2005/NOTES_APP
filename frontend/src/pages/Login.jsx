import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api.js';
import { setToken } from '../lib/auth.js';
import { Card, CardContent, CardHeader } from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/api/auth/login', form);
      setToken(data.token);
      navigate('/notes');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-blue-50 px-6 py-16">
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold">Welcome back</h1>
            <p className="text-sm text-muted">Sign in to your collaborative notes space.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <Input name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} />
              <Input name="password" type="password" placeholder="Password" value={form.password} onChange={onChange} />
              {error && <p className="text-sm text-rose-500">{error}</p>}
              <Button className="w-full" type="submit">
                Sign in
              </Button>
              <p className="text-center text-sm text-muted">
                New here?{' '}
                <Link className="font-semibold text-brand" to="/register">
                  Create an account
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
