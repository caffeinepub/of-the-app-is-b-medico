import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogIn, Loader2 } from 'lucide-react';

export default function LoginForm() {
  const { login, isLoggingIn, isLoginError } = useAuth();
  const [_email, setEmail] = useState('');
  const [_password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-base font-semibold">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="your@email.com"
          value={_email}
          onChange={e => setEmail(e.target.value)}
          className="h-12 text-base rounded-xl"
          autoComplete="email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-base font-semibold">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={_password}
          onChange={e => setPassword(e.target.value)}
          className="h-12 text-base rounded-xl"
          autoComplete="current-password"
        />
      </div>

      {isLoginError && (
        <div className="bg-danger/10 border border-danger/20 rounded-xl p-3 text-danger text-sm">
          Authentication failed. Please try again.
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoggingIn}
        className="w-full h-12 text-base font-semibold rounded-xl bg-mint hover:bg-mint/90 text-white"
      >
        {isLoggingIn ? (
          <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Signing in...</>
        ) : (
          <><LogIn className="w-5 h-5 mr-2" /> Sign In</>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Secure login powered by Internet Identity
      </p>
    </form>
  );
}
