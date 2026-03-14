import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { routes } from '../app/routes';
import { useAuth } from '../auth/useAuth';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, login } = useAuth();
  const [email, setEmail] = useState('john@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [mode, setMode] = useState('');

  const redirectTo = location.state?.from?.pathname ?? routes.dashboard;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      const result = await login({ email, password });
      setMode(result.mode);
      navigate(redirectTo, { replace: true });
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
        className="grid w-full max-w-5xl overflow-hidden rounded-3xl border bg-card md:grid-cols-[1.05fr_0.95fr]"
      >
        <div className="hidden bg-secondary p-8 md:block">
          <p className="eyebrow">CoreInventory</p>
          <h1 className="mt-3 font-display text-5xl leading-[0.95]">Reliable inventory starts with clean workflows.</h1>
          <p className="mt-4 text-muted-foreground">Minimal, fast, and role-ready interface for day-to-day warehouse operations.</p>
        </div>

        <Card className="rounded-none border-0 shadow-none">
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>Enter your account credentials to continue.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mode === 'mock' ? <Badge variant="warning">API unavailable, using mock session fallback</Badge> : null}
            {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input type="email" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} />
              <Input type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} />
              <Button className="w-full" type="submit" disabled={isLoading}>
                {isLoading ? 'Signing in...' : 'Open Dashboard'}
              </Button>
            </form>
            <p className="text-sm text-muted-foreground">
              New user?{' '}
              <Link to={routes.signup} className="font-semibold text-primary hover:underline">
                Create account
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.section>
    </main>
  );
}
