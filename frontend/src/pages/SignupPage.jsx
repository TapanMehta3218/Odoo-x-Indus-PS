import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { routes } from '../app/routes';
import { useAuth } from '../auth/useAuth';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

export function SignupPage() {
  const navigate = useNavigate();
  const { isLoading, register } = useAuth();
  const [form, setForm] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    confirmPassword: 'password123',
    role: 'inventory_manager',
  });
  const [error, setError] = useState('');
  const [mode, setMode] = useState('');

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const result = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      setMode(result.mode);
      navigate(routes.dashboard, { replace: true });
    } catch (nextError) {
      setError(nextError.message);
    }
  }

  return (
    <main className="surface-grid grid min-h-screen place-items-center px-4 py-8">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-xl"
      >
        <Card className="rounded-3xl">
          <CardHeader>
            <p className="eyebrow">Registration</p>
            <CardTitle>Create Account</CardTitle>
            <CardDescription>Step 1 of 3: basic profile setup</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mode === 'mock' ? <Badge variant="warning">Backend unavailable, using mock registration flow</Badge> : null}
            {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input placeholder="Full name" value={form.name} onChange={(event) => updateField('name', event.target.value)} />
              <Input type="email" placeholder="Work email" value={form.email} onChange={(event) => updateField('email', event.target.value)} />
              <div className="grid gap-4 md:grid-cols-2">
                <Input type="password" placeholder="Password" value={form.password} onChange={(event) => updateField('password', event.target.value)} />
                <Input type="password" placeholder="Confirm password" value={form.confirmPassword} onChange={(event) => updateField('confirmPassword', event.target.value)} />
              </div>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={form.role}
                onChange={(event) => updateField('role', event.target.value)}
              >
                <option value="admin">admin</option>
                <option value="inventory_manager">inventory_manager</option>
                <option value="warehouse_staff">warehouse_staff</option>
              </select>
              <Button className="w-full" type="submit" disabled={isLoading}>
                {isLoading ? 'Creating account...' : 'Create and Continue'}
              </Button>
            </form>
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link to={routes.login} className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.section>
    </main>
  );
}
