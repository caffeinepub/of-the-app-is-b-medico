import { useState } from 'react';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';

export default function AuthScreen() {
  const [tab, setTab] = useState<'login' | 'signup'>('login');

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header illustration */}
      <div className="flex-shrink-0 bg-mint-light dark:bg-mint/10 flex flex-col items-center justify-center pt-10 pb-6 px-6">
        <img
          src="/assets/generated/b-medico-logo.dim_256x256.png"
          alt="B. Medico"
          className="w-20 h-20 rounded-3xl shadow-soft mb-4 object-cover"
        />
        <h1 className="font-display text-3xl font-bold text-foreground">B. Medico</h1>
        <p className="text-muted-foreground text-base mt-1">Your personal medicine companion</p>
      </div>

      {/* Onboarding illustration */}
      <div className="flex-shrink-0 flex justify-center px-6 py-4">
        <img
          src="/assets/generated/onboarding-illustration.dim_800x600.png"
          alt="Medicine tracking"
          className="w-full max-w-xs h-40 object-contain"
        />
      </div>

      {/* Auth forms */}
      <div className="flex-1 bg-card rounded-t-3xl shadow-soft px-6 pt-6 pb-8">
        {/* Tab switcher */}
        <div className="flex bg-muted rounded-2xl p-1 mb-6">
          <button
            onClick={() => setTab('login')}
            className={`flex-1 py-2.5 rounded-xl text-base font-semibold transition-all duration-200 ${
              tab === 'login'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setTab('signup')}
            className={`flex-1 py-2.5 rounded-xl text-base font-semibold transition-all duration-200 ${
              tab === 'signup'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground'
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="animate-fade-in">
          {tab === 'login' ? (
            <LoginForm />
          ) : (
            <SignUpForm onSuccess={() => setTab('login')} />
          )}
        </div>
      </div>
    </div>
  );
}
