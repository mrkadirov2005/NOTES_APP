import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api.js';
import { setToken } from '../lib/auth.js';
import { Card, CardContent, CardHeader } from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await api.post('/api/auth/register', form);
      const { data } = await api.post('/api/auth/login', {
        email: form.email,
        password: form.password
      });
      setToken(data.token);
      navigate('/notes');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-blue-50 px-6 py-16">
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold">Create your workspace</h1>
            <p className="text-sm text-muted">Start collaborating in real time.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <Input name="name" placeholder="Full name" value={form.name} onChange={onChange} />
              <Input name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} />
              <Input name="password" type="password" placeholder="Password" value={form.password} onChange={onChange} />
              {error && <p className="text-sm text-rose-500">{error}</p>}
              <Button className="w-full" type="submit">
                Create account
              </Button>
              <p className="text-center text-sm text-muted">
                Already have one?{' '}
                <Link className="font-semibold text-brand" to="/login">
                  Sign in
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
