import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, Loader2 } from 'lucide-react';

interface SignUpFormProps {
  onSuccess: () => void;
}

export default function SignUpForm({ onSuccess: _onSuccess }: SignUpFormProps) {
  const { login, isLoggingIn, isLoginError } = useAuth();
  const [_name, setName] = useState('');
  const [_email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signup-name" className="text-base font-semibold">Full Name</Label>
        <Input
          id="signup-name"
          type="text"
          placeholder="Your name"
          value={_name}
          onChange={e => setName(e.target.value)}
          className="h-12 text-base rounded-xl"
          autoComplete="name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-email" className="text-base font-semibold">Email</Label>
        <Input
          id="signup-email"
          type="email"
          placeholder="your@email.com"
          value={_email}
          onChange={e => setEmail(e.target.value)}
          className="h-12 text-base rounded-xl"
          autoComplete="email"
        />
      </div>

      {isLoginError && (
        <div className="bg-danger/10 border border-danger/20 rounded-xl p-3 text-danger text-sm">
          Registration failed. Please try again.
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoggingIn}
        className="w-full h-12 text-base font-semibold rounded-xl bg-mint hover:bg-mint/90 text-white"
      >
        {isLoggingIn ? (
          <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Creating account...</>
        ) : (
          <><UserPlus className="w-5 h-5 mr-2" /> Create Account</>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Secure authentication via Internet Identity
      </p>
    </form>
  );
}
