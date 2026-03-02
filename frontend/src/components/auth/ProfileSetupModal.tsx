import { useState } from 'react';
import { useSaveCallerUserProfile } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { User, Loader2 } from 'lucide-react';

interface ProfileSetupModalProps {
  open: boolean;
}

export default function ProfileSetupModal({ open }: ProfileSetupModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const { mutate: saveProfile, isPending, isError } = useSaveCallerUserProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveProfile({
      name: name.trim(),
      email: email.trim(),
      emergencyContact: '7980442821',
    });
  };

  return (
    <Dialog open={open}>
      <DialogContent className="rounded-3xl max-w-sm mx-auto" onInteractOutside={e => e.preventDefault()}>
        <DialogHeader>
          <div className="flex justify-center mb-2">
            <div className="w-16 h-16 rounded-full bg-mint-light flex items-center justify-center">
              <User className="w-8 h-8 text-mint" />
            </div>
          </div>
          <DialogTitle className="text-center font-display text-2xl">Welcome to B. Medico!</DialogTitle>
          <DialogDescription className="text-center text-base">
            Let's set up your profile to get started.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="profile-name" className="text-base font-semibold">Your Name *</Label>
            <Input
              id="profile-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={e => setName(e.target.value)}
              className="h-12 text-base rounded-xl"
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-email" className="text-base font-semibold">Email (optional)</Label>
            <Input
              id="profile-email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="h-12 text-base rounded-xl"
            />
          </div>

          {isError && (
            <div className="bg-danger/10 border border-danger/20 rounded-xl p-3 text-danger text-sm">
              Failed to save profile. Please try again.
            </div>
          )}

          <Button
            type="submit"
            disabled={isPending || !name.trim()}
            className="w-full h-12 text-base font-semibold rounded-xl bg-mint hover:bg-mint/90 text-white"
          >
            {isPending ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
            ) : (
              'Get Started 🎉'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
