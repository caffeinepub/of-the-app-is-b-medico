import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './hooks/useAuth';
import { useGetCallerUserProfile } from './hooks/useQueries';
import AuthScreen from './components/auth/AuthScreen';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import BottomNavigation from './components/navigation/BottomNavigation';
import HomeScreen from './components/home/HomeScreen';
import HistoryScreen from './components/history/HistoryScreen';
import WeeklyReportScreen from './components/reports/WeeklyReportScreen';
import ProfileScreen from './components/profile/ProfileScreen';
import AddMedicineForm from './components/medicine/AddMedicineForm';
import DoseActionModal from './components/dose/DoseActionModal';
import EndCycleModal from './components/medicine/EndCycleModal';
import EmergencyAlertIndicator from './components/alerts/EmergencyAlertIndicator';
import OfflineBanner from './components/common/OfflineBanner';
import SmartPillScanner from './components/scanner/SmartPillScanner';
import ThemeToggle from './components/common/ThemeToggle';
import { Toaster } from '@/components/ui/sonner';
import {
  type LocalMedicine,
  type HistoryEntry,
  getLocalMedicines,
} from './hooks/useQueries';
import { requestNotificationPermission, checkAndFireNotifications, checkStockAlerts } from './services/notificationService';
import { getOfflineQueue } from './services/offlineQueue';

type Tab = 'home' | 'history' | 'report' | 'profile';
type Screen = 'main' | 'add-medicine' | 'scanner';

export default function App() {
  const { isAuthenticated, isInitializing } = useAuth();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [activeScreen, setActiveScreen] = useState<Screen>('main');
  const [prefillMedicine, setPrefillMedicine] = useState<Partial<LocalMedicine> | undefined>();
  const [scanPrefill, setScanPrefill] = useState<{ name?: string; totalTablets?: number } | undefined>();

  // Dose action modal
  const [doseModalMedicine, setDoseModalMedicine] = useState<LocalMedicine | null>(null);
  const [doseModalOpen, setDoseModalOpen] = useState(false);

  // End cycle modal
  const [endCycleMedicine, setEndCycleMedicine] = useState<LocalMedicine | null>(null);
  const [endCycleOpen, setEndCycleOpen] = useState(false);

  // Emergency alert
  const [emergencyMedicineName, setEmergencyMedicineName] = useState<string | null>(null);

  // Offline state
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queueLength, setQueueLength] = useState(0);

  // Refresh trigger
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  // Initialize theme from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('bmedico_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Online/offline tracking
  useEffect(() => {
    const handleOnline = () => { setIsOnline(true); setQueueLength(0); };
    const handleOffline = () => { setIsOnline(false); setQueueLength(getOfflineQueue().length); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Notification setup & reminder polling
  useEffect(() => {
    if (!isAuthenticated) return;
    requestNotificationPermission();

    const poll = setInterval(() => {
      checkAndFireNotifications((medicineId, medicineName) => {
        const med = getLocalMedicines().find(m => m.id === medicineId);
        if (med) {
          setDoseModalMedicine(med);
          setDoseModalOpen(true);
        } else {
          setDoseModalMedicine({ id: medicineId, name: medicineName } as LocalMedicine);
          setDoseModalOpen(true);
        }
      });

      // Check stock alerts
      checkStockAlerts(getLocalMedicines());

      // Check for zero-stock medicines
      const zeroStock = getLocalMedicines().find(m => m.isActive && m.remainingTablets <= 0);
      if (zeroStock && !endCycleOpen) {
        setEndCycleMedicine(zeroStock);
        setEndCycleOpen(true);
      }

      setQueueLength(getOfflineQueue().length);
    }, 30_000);

    return () => clearInterval(poll);
  }, [isAuthenticated, endCycleOpen]);

  // Show loading while initializing
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/assets/generated/b-medico-logo.dim_256x256.png"
            alt="B. Medico"
            className="w-20 h-20 rounded-3xl shadow-soft animate-pulse-soft"
          />
          <p className="text-muted-foreground font-semibold text-lg">Loading B. Medico...</p>
        </div>
      </div>
    );
  }

  // Show auth screen if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <AuthScreen />
        <Toaster />
      </>
    );
  }

  // Show profile setup if authenticated but no profile
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Handle restart from history
  const handleRestart = (entry: HistoryEntry) => {
    setPrefillMedicine({
      name: entry.name,
      photoUrl: entry.photoUrl,
      totalTablets: entry.totalTablets,
      doseFraction: entry.doseFraction,
      dosesPerDay: entry.dosesPerDay,
      reminders: entry.reminders,
    });
    setActiveScreen('add-medicine');
    setActiveTab('home');
  };

  // Handle scan result
  const handleScanResult = (data: { name?: string; totalTablets?: number }) => {
    setScanPrefill(data);
    setPrefillMedicine({
      name: data.name || '',
      totalTablets: data.totalTablets || 0,
    });
    setActiveScreen('add-medicine');
  };

  return (
    <div className="min-h-screen bg-background max-w-lg mx-auto relative">
      {/* Offline banner */}
      {!isOnline && (
        <OfflineBanner queueLength={queueLength} isSyncing={false} />
      )}

      {/* Emergency alert */}
      {emergencyMedicineName && (
        <EmergencyAlertIndicator
          medicineName={emergencyMedicineName}
          onDismiss={() => setEmergencyMedicineName(null)}
        />
      )}

      {/* Header bar */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-sm border-b border-border/30 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/assets/generated/b-medico-logo.dim_256x256.png"
            alt="B. Medico"
            className="w-8 h-8 rounded-xl object-cover"
          />
          <span className="font-display font-bold text-lg text-foreground">B. Medico</span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {activeScreen === 'add-medicine' ? (
          <AddMedicineForm
            key={refreshKey}
            onBack={() => { setActiveScreen('main'); setPrefillMedicine(undefined); setScanPrefill(undefined); }}
            onSuccess={() => { setActiveScreen('main'); setPrefillMedicine(undefined); setScanPrefill(undefined); refresh(); }}
            prefillData={prefillMedicine}
            scanPrefill={scanPrefill}
          />
        ) : activeScreen === 'scanner' ? (
          <SmartPillScanner
            onBack={() => setActiveScreen('main')}
            onConfirm={handleScanResult}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeScreen
                key={refreshKey}
                userProfile={userProfile ?? null}
                onAddMedicine={() => { setPrefillMedicine(undefined); setActiveScreen('add-medicine'); }}
                onScanPills={() => setActiveScreen('scanner')}
                onLogDose={(med) => { setDoseModalMedicine(med); setDoseModalOpen(true); }}
              />
            )}
            {activeTab === 'history' && (
              <HistoryScreen onRestart={handleRestart} />
            )}
            {activeTab === 'report' && (
              <WeeklyReportScreen />
            )}
            {activeTab === 'profile' && (
              <ProfileScreen />
            )}
          </>
        )}
      </main>

      {/* Bottom navigation (only on main screens) */}
      {activeScreen === 'main' && (
        <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      )}

      {/* Modals */}
      <DoseActionModal
        medicine={doseModalMedicine}
        open={doseModalOpen}
        onClose={() => { setDoseModalOpen(false); setDoseModalMedicine(null); }}
        onEmergencyAlert={(name) => setEmergencyMedicineName(name)}
        onRefresh={refresh}
      />

      <EndCycleModal
        medicine={endCycleMedicine}
        open={endCycleOpen}
        onClose={() => { setEndCycleOpen(false); setEndCycleMedicine(null); }}
        onRefresh={refresh}
      />

      {/* Profile setup modal */}
      <ProfileSetupModal open={showProfileSetup} />

      <Toaster />
    </div>
  );
}
