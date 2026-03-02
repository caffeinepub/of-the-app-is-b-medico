import { useState } from 'react';
import { User, LogOut, Pill, Activity, Shield, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../hooks/useAuth';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { getLocalMedicines, getLocalDoseLogs, calculateAdherence, calculateStreak } from '../../hooks/useQueries';
import ThemeToggle from '../common/ThemeToggle';

export default function ProfileScreen() {
  const { logout, principalId } = useAuth();
  const { data: userProfile } = useGetCallerUserProfile();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const medicines = getLocalMedicines();
  const activeMedicines = medicines.filter(m => m.isActive);
  const logs = getLocalDoseLogs();
  const adherence = calculateAdherence(logs);
  const streak = calculateStreak(logs);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full pb-24 page-transition">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <h1 className="font-display text-2xl font-bold text-foreground">Profile</h1>
      </div>

      {/* User card */}
      <div className="px-5 mb-5">
        <div className="bg-card rounded-3xl p-5 border border-border/50 shadow-soft">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-mint-light dark:bg-mint/20 flex items-center justify-center flex-shrink-0">
              <User className="w-8 h-8 text-mint" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-xl font-bold text-foreground truncate">
                {userProfile?.name || 'User'}
              </h2>
              {userProfile?.email && (
                <p className="text-sm text-muted-foreground truncate">{userProfile.email}</p>
              )}
              {principalId && (
                <p className="text-xs text-muted-foreground/50 truncate mt-0.5 font-mono">
                  ID: {principalId.slice(0, 16)}…
                </p>
              )}
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="px-5 mb-5">
        <h2 className="font-display text-lg font-bold text-foreground mb-3">Your Stats</h2>
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Active Meds" value={String(activeMedicines.length)} color="mint" />
          <StatCard label="Adherence" value={`${adherence}%`} color="success" />
          <StatCard label="Streak" value={`${streak}d`} color="peach" />
        </div>
      </div>

      {/* Settings */}
      <div className="px-5 mb-5">
        <h2 className="font-display text-lg font-bold text-foreground mb-3">Settings</h2>
        <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
          <SettingRow
            icon={<Shield className="w-5 h-5 text-mint" />}
            label="Emergency Contact"
            value="7980442821"
            locked
          />
          <SettingRow
            icon={<Pill className="w-5 h-5 text-lavender" />}
            label="Active Medicines"
            value={String(activeMedicines.length)}
          />
          <SettingRow
            icon={<Activity className="w-5 h-5 text-sky" />}
            label="Total Dose Logs"
            value={String(logs.length)}
          />
        </div>
      </div>

      {/* About */}
      <div className="px-5 mb-5">
        <div className="bg-mint-light dark:bg-mint/10 rounded-2xl p-4 text-center">
          <img
            src="/assets/generated/b-medico-logo.dim_256x256.png"
            alt="B. Medico"
            className="w-12 h-12 rounded-2xl mx-auto mb-2 object-cover"
          />
          <p className="font-display font-bold text-lg text-foreground">B. Medico</p>
          <p className="text-sm text-muted-foreground mt-0.5">Your personal medicine companion</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Version 1.0.0</p>
        </div>
      </div>

      {/* Logout */}
      <div className="px-5">
        <Button
          onClick={handleLogout}
          disabled={isLoggingOut}
          variant="outline"
          className="w-full h-12 rounded-2xl text-base font-semibold border-2 border-danger/30 text-danger hover:bg-danger/5 hover:border-danger/50"
        >
          {isLoggingOut ? (
            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Signing out...</>
          ) : (
            <><LogOut className="w-5 h-5 mr-2" /> Sign Out</>
          )}
        </Button>
      </div>

      {/* Footer */}
      <div className="px-5 pt-6 pb-2 text-center">
        <p className="text-xs text-muted-foreground/80 font-semibold mb-1">
          Developed by Rounak
        </p>
        <p className="text-xs text-muted-foreground/60">
          Built with{' '}
          <span className="text-danger">♥</span>{' '}
          using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'b-medico')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-mint hover:underline font-semibold"
          >
            caffeine.ai
          </a>
          {' '}· © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    mint: 'bg-mint-light text-mint dark:bg-mint/10',
    success: 'bg-success-light text-success dark:bg-success/10',
    peach: 'bg-peach-light text-peach dark:bg-peach/10',
  };
  return (
    <div className={`rounded-2xl p-3 text-center ${colorMap[color] || colorMap.mint}`}>
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className="text-xs font-semibold opacity-80 mt-0.5">{label}</p>
    </div>
  );
}

function SettingRow({
  icon,
  label,
  value,
  locked,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  locked?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/30 last:border-0">
      <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold text-foreground">{label}</p>
        <p className="text-sm text-muted-foreground truncate">{value}</p>
      </div>
      {!locked && <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
      {locked && (
        <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-medium">
          Fixed
        </span>
      )}
    </div>
  );
}
