import { useState, useEffect } from 'react';
import { api } from '../../api/client';

interface FitnessEntry {
  id: string;
  date: string;
  weight?: number;
  steps?: number;
  calories?: number;
  workout?: string;
  duration?: number; // in minutes
  notes?: string;
  distanceKm?: number;
  moveMinutes?: number;
  heartPoints?: number;
}

interface GoogleFitDetails {
  date: string;
  steps?: number;
  calories?: number;
  weight?: number;
  distanceMeters?: number;
  distanceKm?: number;
  moveMinutes?: number;
  heartPoints?: number;
  workouts?: Array<{
    name: string;
    duration: number;
    startTime?: string;
    endTime?: string;
    activityType?: number;
  }>;
}

export function FitnessTracking() {
  const [entries, setEntries] = useState<FitnessEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [form, setForm] = useState<Partial<FitnessEntry>>({
    date: selectedDate,
  });
  const [editing, setEditing] = useState<FitnessEntry | null>(null);
  const [viewMode, setViewMode] = useState<'today' | 'history' | 'stats'>('today');
  const [googleFitConnected, setGoogleFitConnected] = useState(false);
  const [loadingGoogleFit, setLoadingGoogleFit] = useState(false);
  const [syncingGoogleFit, setSyncingGoogleFit] = useState(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [syncingBackfill, setSyncingBackfill] = useState(false);
  const [historyPage, setHistoryPage] = useState(0);
  const HISTORY_PAGE_SIZE = 7;
  const [chartRange, setChartRange] = useState<'today' | 7 | 15 | 30>('today');
  /** Last Google Fit API response for the selected date (shows extra details: distance, move mins, heart points, workout times) */
  const [googleFitDetails, setGoogleFitDetails] = useState<GoogleFitDetails | null>(null);

  // Load entries from localStorage (can be migrated to API later)
  const loadEntries = () => {
    try {
      const stored = localStorage.getItem('fitnessEntries');
      if (stored) {
        const parsed = JSON.parse(stored) as FitnessEntry[];
        setEntries(parsed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }
    } catch (e) {
      // Failed to load fitness entries
    } finally {
      setLoading(false);
    }
  };

  const saveEntries = (newEntries: FitnessEntry[]) => {
    localStorage.setItem('fitnessEntries', JSON.stringify(newEntries));
    setEntries(newEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  useEffect(() => {
    setGoogleFitDetails(prev => (prev?.date === selectedDate ? prev : null));
  }, [selectedDate]);

  useEffect(() => {
    loadEntries();
    // Check Google Fit status asynchronously - don't block page load
    setTimeout(() => {
      checkGoogleFitStatus().catch(() => {
        // Silently fail - Google Fit connection is optional
      });
    }, 100);
    
    // Check for OAuth callback params
    const params = new URLSearchParams(window.location.search);
    if (params.get('connected') === 'true') {
      setNotification({ type: 'success', message: 'Successfully connected to Google Fit!' });
      checkGoogleFitStatus().catch(() => {
        // Silently fail
      });
      window.history.replaceState({}, '', window.location.pathname);
      setTimeout(() => setNotification(null), 5000);
    } else if (params.get('error')) {
      const error = params.get('error');
      const details = params.get('details');
      let errorMessage = `Failed to connect: ${error}`;
      
      if (error === 'db_migration_needed') {
        errorMessage = 'Database migration needed. Please run: npm run db:migrate';
      } else if (error === 'token_exchange_failed') {
        errorMessage = 'Failed to exchange authorization code. Please check your Google OAuth credentials.';
      } else if (error === 'missing_params') {
        errorMessage = 'Missing authorization parameters. Please try connecting again.';
      } else if (details) {
        errorMessage += ` (${details})`;
      }
      
      setNotification({ type: 'error', message: errorMessage });
      window.history.replaceState({}, '', window.location.pathname);
      setTimeout(() => setNotification(null), 8000);
    }
  }, []);

  const checkGoogleFitStatus = async () => {
    try {
      // Use fetch directly to avoid auto-redirect logic
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setGoogleFitConnected(false);
        return;
      }
      
      const API_URL = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_URL}/api/admin/fitness/google/status`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          setGoogleFitConnected(json.data.connected);
          if (json.data.connected) {
            setAutoSyncEnabled(true);
          }
        }
      } else if (response.status === 401) {
        // 401 is OK - just means Google Fit isn't connected or token expired
        // Don't redirect - user can still use the fitness page
        setGoogleFitConnected(false);
      }
    } catch (error) {
      // Silently fail - Google Fit connection is optional
      setGoogleFitConnected(false);
    }
  };

  const connectGoogleFit = async () => {
    setLoadingGoogleFit(true);
    try {
      const response = await api.get<{ authUrl: string }>('/api/admin/fitness/google/connect');
      if (response.success && response.data) {
        window.location.href = response.data.authUrl;
      }
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to initiate Google Fit connection' });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setLoadingGoogleFit(false);
    }
  };

  const disconnectGoogleFit = async () => {
    try {
      await api.post('/api/admin/fitness/google/disconnect', {});
      setGoogleFitConnected(false);
      setNotification({ type: 'success', message: 'Disconnected from Google Fit' });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to disconnect' });
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const syncGoogleFitData = async (dateRange?: { startDate: string; endDate: string }, silent = false) => {
    if (!googleFitConnected) return;
    setSyncingGoogleFit(true);
    try {
      const startDate = dateRange?.startDate || selectedDate;
      const endDate = dateRange?.endDate || selectedDate;
      
      const response = await api.get<{
        steps?: number;
        calories?: number;
        weight?: number;
        workouts?: Array<{ name: string; duration: number; startTime?: string; endTime?: string; activityType?: number }>;
        date?: string;
        distanceMeters?: number;
        distanceKm?: number;
        moveMinutes?: number;
        heartPoints?: number;
        dailyData?: Array<{
          date: string;
          steps?: number;
          calories?: number;
          weight?: number;
          workouts?: Array<{ name: string; duration: number; startTime?: string; endTime?: string; activityType?: number }>;
          distanceMeters?: number;
          distanceKm?: number;
          moveMinutes?: number;
          heartPoints?: number;
        }>;
        dateRange?: { start: string; end: string };
      }>(`/api/admin/fitness/google/data?startDate=${startDate}&endDate=${endDate}`);
      
      if (response.success && response.data) {
        const data = response.data;
        
        // Handle multiple days (date range)
        if (data.dailyData && data.dailyData.length > 0) {
          let newEntries = [...entries];
          let syncedCount = 0;
          
          data.dailyData.forEach((dayData) => {
            const existingEntry = entries.find((e) => e.date === dayData.date);
            
            const mergedEntry: FitnessEntry = {
              id: existingEntry?.id || crypto.randomUUID(),
              date: dayData.date,
              steps: dayData.steps ?? existingEntry?.steps,
              calories: dayData.calories ?? existingEntry?.calories,
              weight: dayData.weight ?? existingEntry?.weight,
              workout: dayData.workouts && dayData.workouts.length > 0 
                ? dayData.workouts.map(w => `${w.name} (${w.duration} min)`).join(', ')
                : existingEntry?.workout,
              duration: dayData.workouts && dayData.workouts.length > 0
                ? dayData.workouts.reduce((sum, w) => sum + w.duration, 0)
                : existingEntry?.duration,
              notes: existingEntry?.notes,
              distanceKm: dayData.distanceKm ?? existingEntry?.distanceKm,
              moveMinutes: dayData.moveMinutes ?? existingEntry?.moveMinutes,
              heartPoints: dayData.heartPoints ?? existingEntry?.heartPoints,
            };

            const existingIndex = newEntries.findIndex((e) => e.id === mergedEntry.id);
            
            if (existingIndex >= 0) {
              newEntries[existingIndex] = mergedEntry;
            } else {
              newEntries = newEntries.filter((e) => e.date !== mergedEntry.date);
              newEntries.push(mergedEntry);
            }
            
            // Count days with actual data (non-zero values)
            if ((dayData.steps && dayData.steps > 0) || 
                (dayData.calories && dayData.calories > 0) || 
                (dayData.workouts && dayData.workouts.length > 0)) {
              syncedCount++;
            }
          });

          saveEntries(newEntries);
          const selectedDayData = data.dailyData?.find(d => d.date === selectedDate);
          if (selectedDayData) {
            setGoogleFitDetails({
              date: selectedDayData.date,
              steps: selectedDayData.steps,
              calories: selectedDayData.calories,
              weight: selectedDayData.weight,
              distanceMeters: selectedDayData.distanceMeters,
              distanceKm: selectedDayData.distanceKm,
              moveMinutes: selectedDayData.moveMinutes,
              heartPoints: selectedDayData.heartPoints,
              workouts: selectedDayData.workouts,
            });
          }
          
          if (!silent) {
            if (syncedCount === 0) {
              setNotification({ 
                type: 'info', 
                message: 'Sync completed, but no fitness data found in Google Fit for the selected dates.' 
              });
            } else {
              setNotification({ 
                type: 'success', 
                message: `Synced ${syncedCount} days of Google Fit data successfully!` 
              });
            }
            setTimeout(() => setNotification(null), 5000);
          }
        } else if (data.steps !== undefined || data.calories !== undefined || data.workouts?.length || data.distanceMeters !== undefined || data.moveMinutes !== undefined) {
          // Single day sync (existing behavior)
          const existingEntry = entries.find((e) => e.date === selectedDate);
          
          const mergedEntry: FitnessEntry = {
            id: existingEntry?.id || crypto.randomUUID(),
            date: selectedDate,
            steps: data.steps ?? existingEntry?.steps,
            calories: data.calories != null ? Math.round(data.calories) : existingEntry?.calories,
            weight: data.weight ?? existingEntry?.weight,
            workout: data.workouts && data.workouts.length > 0 
              ? data.workouts.map(w => `${w.name} (${w.duration} min)`).join(', ')
              : existingEntry?.workout,
            duration: data.workouts && data.workouts.length > 0
              ? data.workouts.reduce((sum, w) => sum + w.duration, 0)
              : existingEntry?.duration,
            notes: existingEntry?.notes,
            distanceKm: data.distanceKm ?? existingEntry?.distanceKm,
            moveMinutes: data.moveMinutes ?? existingEntry?.moveMinutes,
            heartPoints: data.heartPoints ?? existingEntry?.heartPoints,
          };
          setGoogleFitDetails({
            date: data.date || selectedDate,
            steps: data.steps,
            calories: data.calories != null ? Math.round(data.calories) : undefined,
            weight: data.weight,
            distanceMeters: data.distanceMeters,
            distanceKm: data.distanceKm,
            moveMinutes: data.moveMinutes,
            heartPoints: data.heartPoints,
            workouts: data.workouts,
          });

          const existingIndex = entries.findIndex((e) => e.id === mergedEntry.id);
          let newEntries: FitnessEntry[];
          
          if (existingIndex >= 0) {
            newEntries = [...entries];
            newEntries[existingIndex] = mergedEntry;
          } else {
            newEntries = entries.filter((e) => e.date !== mergedEntry.date);
            newEntries.push(mergedEntry);
          }

          saveEntries(newEntries);
          setEditing(mergedEntry);
          setForm(mergedEntry);
          if (!silent) {
            setNotification({ type: 'success', message: 'Google Fit data synced successfully!' });
            setTimeout(() => setNotification(null), 5000);
          }
        }
      } else {
        if (!silent) {
          // Check if it's an empty response vs an error
          if (response.data && response.data.dailyData && response.data.dailyData.length === 0) {
            setNotification({ 
              type: 'info', 
              message: 'No fitness data found in Google Fit for the selected date range. Make sure you have data synced in Google Fit app.' 
            });
          } else {
            setNotification({ type: 'error', message: 'No data received from Google Fit' });
          }
          setTimeout(() => setNotification(null), 8000);
        }
      }
    } catch (error: any) {
      const errorCode = error?.response?.error?.code || '';
      const isTokenRevoked = errorCode === 'TOKEN_REVOKED' || errorCode === 'NOT_CONNECTED';

      if (isTokenRevoked) {
        // Token was revoked or lost — reset UI connection state
        setGoogleFitConnected(false);
        setAutoSyncEnabled(false);
        setNotification({
          type: 'error',
          message: 'Google Fit connection has expired or been revoked. Please reconnect.',
        });
        setTimeout(() => setNotification(null), 10000);
      } else if (!silent) {
        let errorMessage = 'Failed to sync Google Fit data';
        if (error?.message) {
          errorMessage = error.message;
        } else if (error?.error?.message) {
          errorMessage = error.error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        setNotification({ type: 'error', message: `Error: ${errorMessage}` });
        setTimeout(() => setNotification(null), 8000);
      }
    } finally {
      setSyncingGoogleFit(false);
    }
  };


  const syncLastNDays = async (days: number) => {
    if (!googleFitConnected || syncingBackfill) return;
    setSyncingBackfill(true);
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    const startDate = start.toISOString().split('T')[0];
    const endDate = end.toISOString().split('T')[0];
    await syncGoogleFitData({ startDate, endDate });
    setSyncingBackfill(false);
  };

  useEffect(() => {
    const todayEntry = entries.find((e) => e.date === selectedDate);
    if (todayEntry) {
      setEditing(todayEntry);
      setForm(todayEntry);
    } else {
      setEditing(null);
      setForm({ date: selectedDate });
    }
  }, [selectedDate, entries]);

  // Auto-sync every 1 minute when enabled and connected
  useEffect(() => {
    if (!googleFitConnected || !autoSyncEnabled) {
      return;
    }

    // Function to perform auto-sync for today's date
    const performAutoSync = async () => {
      if (!googleFitConnected) return;
      
      const today = new Date().toISOString().split('T')[0];
      try {
        setSyncingGoogleFit(true);
        const response = await api.get<{
          steps?: number;
          calories?: number;
          weight?: number;
          workouts?: Array<{ name: string; duration: number }>;
          date?: string;
        }>(`/api/admin/fitness/google/data?startDate=${today}&endDate=${today}`);
        
        if (response.success && response.data) {
          const data = response.data;
          if (data.steps || data.calories || data.workouts) {
            // Use functional update to get latest entries
            setEntries((currentEntries) => {
              const existingEntry = currentEntries.find((e) => e.date === today);
              const mergedEntry: FitnessEntry = {
                id: existingEntry?.id || crypto.randomUUID(),
                date: today,
                steps: data.steps || existingEntry?.steps,
                calories: data.calories ? Math.round(data.calories) : existingEntry?.calories,
                weight: data.weight || existingEntry?.weight,
                workout: data.workouts && data.workouts.length > 0 
                  ? data.workouts.map(w => `${w.name} (${w.duration} min)`).join(', ')
                  : existingEntry?.workout,
                duration: data.workouts && data.workouts.length > 0
                  ? data.workouts.reduce((sum, w) => sum + w.duration, 0)
                  : existingEntry?.duration,
                notes: existingEntry?.notes,
              };

              const existingIndex = currentEntries.findIndex((e) => e.id === mergedEntry.id);
              let newEntries: FitnessEntry[];
              
              if (existingIndex >= 0) {
                newEntries = [...currentEntries];
                newEntries[existingIndex] = mergedEntry;
              } else {
                newEntries = currentEntries.filter((e) => e.date !== mergedEntry.date);
                newEntries.push(mergedEntry);
              }

              // Save to localStorage
              localStorage.setItem('fitnessEntries', JSON.stringify(newEntries));
              
              return newEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            });
          }
        }
      } catch (error: any) {
        const errorCode = error?.response?.error?.code || '';
        if (errorCode === 'TOKEN_REVOKED' || errorCode === 'NOT_CONNECTED') {
          // Stop auto-sync and prompt user to reconnect
          setGoogleFitConnected(false);
          setAutoSyncEnabled(false);
          setNotification({
            type: 'error',
            message: 'Google Fit connection has expired. Please reconnect to resume syncing.',
          });
          setTimeout(() => setNotification(null), 10000);
        }
        // Otherwise silent fail for auto-sync
      } finally {
        setSyncingGoogleFit(false);
      }
    };

    // Sync immediately on mount/enable
    performAutoSync();

    // Set up interval to sync every 1 minute (60000ms)
    const intervalId = setInterval(() => {
      performAutoSync();
    }, 60000); // 1 minute

    // Cleanup interval on unmount or when conditions change
    return () => {
      clearInterval(intervalId);
    };
  }, [googleFitConnected, autoSyncEnabled]);

  const handleSave = () => {
    if (!form.date) return;

    const entry: FitnessEntry = {
      id: editing?.id || crypto.randomUUID(),
      date: form.date,
      weight: form.weight ? Number(form.weight) : undefined,
      steps: form.steps ? Number(form.steps) : undefined,
      calories: form.calories ? Number(form.calories) : undefined,
      workout: form.workout?.trim() || undefined,
      duration: form.duration ? Number(form.duration) : undefined,
      notes: form.notes?.trim() || undefined,
    };

    const existingIndex = entries.findIndex((e) => e.id === entry.id);
    let newEntries: FitnessEntry[];
    
    if (existingIndex >= 0) {
      newEntries = [...entries];
      newEntries[existingIndex] = entry;
    } else {
      // Allow multiple entries per day: just append
      newEntries = [...entries, entry];
    }

    saveEntries(newEntries);
    setEditing(entry);
    setNotification({ type: 'success', message: 'Fitness data saved successfully!' });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleDelete = (id: string) => {
    const newEntries = entries.filter((e) => e.id !== id);
    saveEntries(newEntries);
    if (editing?.id === id) {
      setEditing(null);
      setForm({ date: selectedDate });
    }
    setNotification({ type: 'success', message: 'Entry deleted successfully' });
    setTimeout(() => setNotification(null), 5000);
  };

  const todayEntry = entries.find((e) => e.date === selectedDate);
  const weightEntries = entries.filter((e) => e.weight && e.weight > 0);
  const avgWeight = weightEntries.length > 0
    ? weightEntries.reduce((sum, e) => sum + (e.weight || 0), 0) / weightEntries.length
    : 0;
  const totalSteps = entries.reduce((sum, e) => sum + (e.steps || 0), 0);
  const totalCalories = entries.reduce((sum, e) => sum + (e.calories || 0), 0);
  const workoutCount = entries.filter((e) => e.workout).length;
  const totalWorkoutMinutes = entries.reduce((sum, e) => sum + (e.duration || 0), 0);
  const totalDistanceKm = entries.reduce((sum, e) => sum + (e.distanceKm || 0), 0);
  const totalMoveMinutes = entries.reduce((sum, e) => sum + (e.moveMinutes || 0), 0);
  const totalHeartPoints = entries.reduce((sum, e) => sum + (e.heartPoints || 0), 0);
  const daysWithSteps = entries.filter((e) => (e.steps || 0) > 0).length;
  const avgSteps = daysWithSteps > 0 ? Math.round(totalSteps / daysWithSteps) : 0;
  const bestStepsEntry = entries.reduce<FitnessEntry | null>((best, e) => (!best || (e.steps || 0) > (best.steps || 0) ? e : best), null);
  const bestCaloriesEntry = entries.reduce<FitnessEntry | null>((best, e) => (!best || (e.calories || 0) > (best.calories || 0) ? e : best), null);

  // Dynamic chart data — recomputes whenever chartRange changes
  const todayStr = new Date().toISOString().split('T')[0];
  const todayEntries = entries.filter((e) => e.date === todayStr);
  const todayStats = {
    steps: todayEntries.reduce((s, e) => s + (e.steps || 0), 0),
    calories: todayEntries.reduce((s, e) => s + (e.calories || 0), 0),
    distanceKm: todayEntries.reduce((s, e) => s + (e.distanceKm || 0), 0),
    moveMinutes: todayEntries.reduce((s, e) => s + (e.moveMinutes || 0), 0),
    heartPoints: todayEntries.reduce((s, e) => s + (e.heartPoints || 0), 0),
    weight: todayEntries.find((e) => e.weight)?.weight ?? null,
  };

  const chartDays = typeof chartRange === 'number' ? chartRange : 0;
  const chartData = chartDays > 0
    ? Array.from({ length: chartDays }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (chartDays - 1 - i));
        const dateStr = d.toISOString().split('T')[0];
        const dayEntries = entries.filter((e) => e.date === dateStr);
        const shortLabel = chartDays <= 7
          ? d.toLocaleDateString('en-US', { weekday: 'short' })
          : chartDays <= 15
          ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : String(d.getDate());
        return {
          date: dateStr,
          label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          shortLabel,
          steps: dayEntries.reduce((s, e) => s + (e.steps || 0), 0),
          calories: dayEntries.reduce((s, e) => s + (e.calories || 0), 0),
          distanceKm: dayEntries.reduce((s, e) => s + (e.distanceKm || 0), 0),
        };
      })
    : [];
  const maxStepsChart = Math.max(...chartData.map((d) => d.steps), 1);
  const maxCaloriesChart = Math.max(...chartData.map((d) => d.calories), 1);
  const maxDistanceChart = Math.max(...chartData.map((d) => d.distanceKm), 1);

  // Group entries by date for History accordions (newest first)
  const entriesByDate = entries.reduce<Record<string, FitnessEntry[]>>((acc, entry) => {
    const d = entry.date;
    if (!acc[d]) acc[d] = [];
    acc[d].push(entry);
    return acc;
  }, {});
  const sortedDates = Object.keys(entriesByDate).sort((a, b) => b.localeCompare(a));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notification Banner */}
      {notification && (
        <div
          className={`rounded-lg border p-4 shadow-lg ${
            notification.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-200'
              : notification.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200'
              : 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {notification.type === 'success' && (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {notification.type === 'error' && (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              {notification.type === 'info' && (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <span className="font-medium">{notification.message}</span>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="ml-4 text-current opacity-70 hover:opacity-100"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-pink p-8 text-white shadow-lg">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-bold">Fitness Tracking</h1>
              {/* Connection Status Badge */}
              <div className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
                googleFitConnected 
                  ? 'bg-green-500/20 text-green-100' 
                  : 'bg-yellow-500/20 text-yellow-100'
              }`}>
                <span className={`h-2 w-2 rounded-full ${
                  googleFitConnected ? 'bg-green-400' : 'bg-yellow-400'
                }`} />
                <span>{googleFitConnected ? 'Connected' : 'Not Connected'}</span>
              </div>
            </div>
            <p className="mt-1 text-white/90">Track your daily fitness activities and progress</p>
          </div>
          <div className="flex flex-col gap-2">
            {googleFitConnected ? (
              <>
                <button
                  onClick={() => syncGoogleFitData()}
                  disabled={syncingGoogleFit || syncingBackfill}
                  className="rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/30 disabled:opacity-50"
                >
                  {syncingGoogleFit ? 'Syncing...' : '🔄 Sync Today'}
                </button>
                <button
                  onClick={() => syncLastNDays(30)}
                  disabled={syncingGoogleFit || syncingBackfill}
                  className="rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/30 disabled:opacity-50"
                  title="Fetch all missing data from the last 30 days"
                >
                  {syncingBackfill ? 'Backfilling...' : '📅 Sync Last 30 Days'}
                </button>
                <button
                  onClick={disconnectGoogleFit}
                  className="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Disconnect Google Fit
                </button>
              </>
            ) : (
              <button
                onClick={connectGoogleFit}
                disabled={loadingGoogleFit}
                className="rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/30 disabled:opacity-50"
              >
                {loadingGoogleFit ? 'Connecting...' : '🔗 Connect Google Fit'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setViewMode('today')}
          className={`px-4 py-2 font-medium transition ${
            viewMode === 'today'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Today
        </button>
        <button
          onClick={() => { setViewMode('history'); setHistoryPage(0); }}
          className={`px-4 py-2 font-medium transition ${
            viewMode === 'history'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          History
        </button>
        <button
          onClick={() => setViewMode('stats')}
          className={`px-4 py-2 font-medium transition ${
            viewMode === 'stats'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Statistics
        </button>
      </div>

      {/* Today View */}
      {viewMode === 'today' && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
              <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">
                {editing ? 'Edit Entry' : 'Add Entry'} - {new Date(selectedDate).toLocaleDateString()}
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Date
                  </label>
                  <input
                    type="date"
                    value={form.date || ''}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setForm({ ...form, date: e.target.value });
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.weight || ''}
                      onChange={(e) => setForm({ ...form, weight: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="e.g., 75.5"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Steps
                    </label>
                    <input
                      type="number"
                      value={form.steps || ''}
                      onChange={(e) => setForm({ ...form, steps: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="e.g., 10000"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Calories Burned
                    </label>
                    <input
                      type="number"
                      value={form.calories || ''}
                      onChange={(e) => setForm({ ...form, calories: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="e.g., 2500"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Workout Duration (minutes)
                    </label>
                    <input
                      type="number"
                      value={form.duration || ''}
                      onChange={(e) => setForm({ ...form, duration: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="e.g., 60"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Workout Type
                  </label>
                  <input
                    type="text"
                    value={form.workout || ''}
                    onChange={(e) => setForm({ ...form, workout: e.target.value })}
                    placeholder="e.g., Running, Gym, Yoga, Cycling"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Notes
                  </label>
                  <textarea
                    value={form.notes || ''}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Additional notes..."
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                  />
                </div>

                <div className="flex gap-3">
                  {googleFitConnected && (
                    <button
                      onClick={() => syncGoogleFitData()}
                      disabled={syncingGoogleFit}
                      type="button"
                      className="rounded-lg border border-primary-300 px-4 py-2 font-semibold text-primary-600 transition hover:bg-primary-50 dark:border-primary-700 dark:text-primary-400 dark:hover:bg-primary-900/20 disabled:opacity-50"
                    >
                      {syncingGoogleFit ? 'Syncing...' : 'Sync from Google Fit'}
                    </button>
                  )}
                  <button
                    onClick={handleSave}
                    className="flex-1 rounded-lg bg-primary-600 px-4 py-2 font-semibold text-white transition hover:bg-primary-700"
                  >
                    {editing ? 'Update Entry' : 'Save Entry'}
                  </button>
                  {editing && (
                    <button
                      onClick={() => handleDelete(editing.id)}
                      className="rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="space-y-4">
            {/* Google Fit Connection Status */}
            <div className={`rounded-xl border p-6 ${
              googleFitConnected 
                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20' 
                : 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    googleFitConnected 
                      ? 'bg-green-100 dark:bg-green-900/40' 
                      : 'bg-yellow-100 dark:bg-yellow-900/40'
                  }`}>
                    {googleFitConnected ? (
                      <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="h-6 w-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h3 className={`font-semibold ${
                      googleFitConnected 
                        ? 'text-green-800 dark:text-green-200' 
                        : 'text-yellow-800 dark:text-yellow-200'
                    }`}>
                      Google Fit {googleFitConnected ? 'Connected' : 'Not Connected'}
                    </h3>
                    <p className={`text-sm ${
                      googleFitConnected 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-yellow-600 dark:text-yellow-400'
                    }`}>
                      {googleFitConnected 
                        ? (autoSyncEnabled ? 'Auto-sync enabled (every 1 min)' : 'Connected - Click Sync to fetch data')
                        : 'Connect to sync data from Google Fit'}
                    </p>
                    {googleFitConnected && (
                      <div className="mt-2 flex items-center gap-2">
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={autoSyncEnabled}
                            onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                          />
                          <span className="text-xs text-slate-600 dark:text-slate-400">Auto-sync every 1 min</span>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
                {googleFitConnected ? (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => syncGoogleFitData()}
                      disabled={syncingGoogleFit || syncingBackfill}
                      className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-700 disabled:opacity-50"
                    >
                      {syncingGoogleFit ? 'Syncing...' : 'Sync Today'}
                    </button>
                    <button
                      onClick={() => syncLastNDays(30)}
                      disabled={syncingGoogleFit || syncingBackfill}
                      className="rounded-lg border border-primary-300 px-3 py-1.5 text-xs font-semibold text-primary-600 transition hover:bg-primary-50 dark:border-primary-700 dark:text-primary-400 dark:hover:bg-primary-900/20 disabled:opacity-50"
                      title="Backfill missing data from the last 30 days"
                    >
                      {syncingBackfill ? 'Backfilling...' : 'Sync Last 30 Days'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={connectGoogleFit}
                    disabled={loadingGoogleFit}
                    className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-700 disabled:opacity-50"
                  >
                    Connect
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
              <h3 className="mb-4 font-semibold text-slate-800 dark:text-slate-200">Today's Summary</h3>
              {todayEntry ? (
                <div className="space-y-3">
                  {todayEntry.weight != null && todayEntry.weight > 0 && (
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Weight</p>
                      <p className="text-xl font-bold text-primary-600">{todayEntry.weight} kg</p>
                    </div>
                  )}
                  {todayEntry.steps != null && todayEntry.steps > 0 && (
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Steps</p>
                      <p className="text-xl font-bold text-primary-600">{todayEntry.steps.toLocaleString()}</p>
                    </div>
                  )}
                  {todayEntry.calories != null && todayEntry.calories > 0 && (
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Calories</p>
                      <p className="text-xl font-bold text-primary-600">{todayEntry.calories}</p>
                    </div>
                  )}
                  {todayEntry.distanceKm != null && todayEntry.distanceKm > 0 && (
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Distance</p>
                      <p className="text-xl font-bold text-primary-600">{todayEntry.distanceKm.toFixed(2)} km</p>
                    </div>
                  )}
                  {todayEntry.moveMinutes != null && todayEntry.moveMinutes > 0 && (
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Move minutes</p>
                      <p className="text-xl font-bold text-primary-600">{todayEntry.moveMinutes} min</p>
                    </div>
                  )}
                  {todayEntry.heartPoints != null && todayEntry.heartPoints > 0 && (
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Heart Points</p>
                      <p className="text-xl font-bold text-primary-600">{todayEntry.heartPoints}</p>
                    </div>
                  )}
                  {todayEntry.workout && (
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Workout</p>
                      <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">{todayEntry.workout}</p>
                      {todayEntry.duration != null && todayEntry.duration > 0 && (
                        <p className="text-sm text-slate-600 dark:text-slate-400">{todayEntry.duration} min</p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No entry for today yet</p>
              )}
            </div>

            {/* Google Fit details – extra metrics from last sync */}
            {googleFitConnected && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
                <h3 className="mb-1 font-semibold text-slate-800 dark:text-slate-200">Google Fit details</h3>
                <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                  From last sync for {googleFitDetails?.date ? new Date(googleFitDetails.date).toLocaleDateString() : selectedDate}
                </p>
                {googleFitDetails ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {googleFitDetails.steps != null && (
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Steps</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{googleFitDetails.steps.toLocaleString()}</p>
                        </div>
                      )}
                      {googleFitDetails.calories != null && (
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Calories</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{googleFitDetails.calories}</p>
                        </div>
                      )}
                      {(googleFitDetails.distanceKm != null && googleFitDetails.distanceKm > 0) && (
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Distance</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{googleFitDetails.distanceKm.toFixed(2)} km</p>
                        </div>
                      )}
                      {googleFitDetails.moveMinutes != null && googleFitDetails.moveMinutes > 0 && (
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Move minutes</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{googleFitDetails.moveMinutes}</p>
                        </div>
                      )}
                      {googleFitDetails.heartPoints != null && googleFitDetails.heartPoints > 0 && (
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Heart Points</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{googleFitDetails.heartPoints}</p>
                        </div>
                      )}
                      {googleFitDetails.weight != null && googleFitDetails.weight > 0 && (
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Weight</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{googleFitDetails.weight} kg</p>
                        </div>
                      )}
                    </div>
                    {googleFitDetails.workouts && googleFitDetails.workouts.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Sessions</p>
                        <ul className="space-y-2">
                          {googleFitDetails.workouts.map((w, i) => (
                            <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 py-2 px-3 dark:border-slate-600">
                              <span className="font-medium text-slate-800 dark:text-slate-200">{w.name}</span>
                              <span className="text-sm text-slate-600 dark:text-slate-400">{w.duration} min</span>
                              {(w.startTime || w.endTime) && (
                                <span className="w-full text-xs text-slate-500 dark:text-slate-400">
                                  {w.startTime ? new Date(w.startTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '–'}
                                  {w.endTime ? ` – ${new Date(w.endTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}` : ''}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {!googleFitDetails.steps && googleFitDetails.calories == null && !googleFitDetails.distanceKm && googleFitDetails.moveMinutes == null && googleFitDetails.heartPoints == null && googleFitDetails.weight == null && (!googleFitDetails.workouts || googleFitDetails.workouts.length === 0) && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">No Google Fit data for this date yet. Tap Sync to fetch.</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Sync to see steps, distance, move minutes, heart points and sessions here.</p>
                )}
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
              <h3 className="mb-4 font-semibold text-slate-800 dark:text-slate-200">Quick Stats</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Total Entries</p>
                  <p className="text-xl font-bold text-primary-600">{entries.length}</p>
                </div>
                {avgWeight > 0 && (
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Avg Weight</p>
                    <p className="text-xl font-bold text-primary-600">{avgWeight.toFixed(1)} kg</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Total Steps</p>
                  <p className="text-xl font-bold text-primary-600">{totalSteps.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Workouts</p>
                  <p className="text-xl font-bold text-primary-600">{workoutCount}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History View */}
      {viewMode === 'history' && (
        <div className="space-y-4">
          {/* Summary strip */}
          {entries.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
              <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 dark:divide-slate-700 sm:grid-cols-5 sm:divide-y-0">
                <div className="p-3 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Steps</p>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">{totalSteps.toLocaleString()}</p>
                </div>
                <div className="p-3 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Calories</p>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">{totalCalories.toLocaleString()}</p>
                </div>
                <div className="p-3 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Workouts</p>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">{workoutCount}</p>
                </div>
                <div className="p-3 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Workout min</p>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">{totalWorkoutMinutes}</p>
                </div>
                {avgWeight > 0 && (
                  <div className="p-3 text-center">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Avg weight</p>
                    <p className="text-base font-bold text-slate-800 dark:text-slate-200">{avgWeight.toFixed(1)} kg</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            {/* Header with pagination info */}
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
              <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                Fitness History
                {sortedDates.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                    ({sortedDates.length} {sortedDates.length === 1 ? 'day' : 'days'})
                  </span>
                )}
              </h2>
              {sortedDates.length > HISTORY_PAGE_SIZE && (
                <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                  <span className="hidden sm:inline">
                    {historyPage * HISTORY_PAGE_SIZE + 1}–{Math.min((historyPage + 1) * HISTORY_PAGE_SIZE, sortedDates.length)} of {sortedDates.length}
                  </span>
                  <button
                    onClick={() => { setHistoryPage(p => Math.max(0, p - 1)); setExpandedDate(null); }}
                    disabled={historyPage === 0}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700"
                    aria-label="Previous page"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => { setHistoryPage(p => p + 1); setExpandedDate(null); }}
                    disabled={(historyPage + 1) * HISTORY_PAGE_SIZE >= sortedDates.length}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700"
                    aria-label="Next page"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              )}
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {entries.length === 0 ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                  No fitness entries yet. Start tracking your fitness today!
                </div>
              ) : (
                sortedDates
                  .slice(historyPage * HISTORY_PAGE_SIZE, (historyPage + 1) * HISTORY_PAGE_SIZE)
                  .map((date) => {
                    const dayEntries = entriesByDate[date];
                    const daySteps = dayEntries.reduce((s, e) => s + (e.steps || 0), 0);
                    const dayCalories = dayEntries.reduce((s, e) => s + (e.calories || 0), 0);
                    const dayDistanceKm = dayEntries.reduce((s, e) => s + (e.distanceKm || 0), 0);
                    const dayMoveMinutes = dayEntries.reduce((s, e) => s + (e.moveMinutes || 0), 0);
                    const dayHeartPoints = dayEntries.reduce((s, e) => s + (e.heartPoints || 0), 0);
                    const isExpanded = expandedDate === date;
                    return (
                      <div key={date} className="overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedDate(isExpanded ? null : date)}
                          className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                {new Date(date).toLocaleDateString('en-US', {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </span>
                              {(daySteps > 0 || dayCalories > 0 || dayDistanceKm > 0 || dayMoveMinutes > 0 || dayHeartPoints > 0) && (
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                  {[
                                    daySteps > 0 && `👟 ${daySteps.toLocaleString()}`,
                                    dayCalories > 0 && `🔥 ${dayCalories}`,
                                    dayDistanceKm > 0 && `📍 ${dayDistanceKm.toFixed(1)} km`,
                                    dayMoveMinutes > 0 && `⏱ ${dayMoveMinutes} min`,
                                    dayHeartPoints > 0 && `❤️ ${dayHeartPoints}`,
                                  ].filter(Boolean).join('  ')}
                                </span>
                              )}
                            </div>
                          </div>
                          <svg
                            className={`ml-2 h-4 w-4 flex-shrink-0 text-slate-400 transition-transform dark:text-slate-500 ${isExpanded ? 'rotate-90' : ''}`}
                            fill="none" stroke="currentColor" viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                        {isExpanded && (
                          <div className="border-t border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-800/50">
                            {dayEntries.map((entry) => (
                              <div
                                key={entry.id}
                                className="flex items-start justify-between border-b border-slate-200 px-4 py-3 last:border-b-0 dark:border-slate-700"
                              >
                                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                                  {entry.weight != null && (
                                    <span><span className="text-slate-500 dark:text-slate-400">Weight </span><span className="font-medium text-slate-800 dark:text-slate-200">{entry.weight} kg</span></span>
                                  )}
                                  {entry.steps != null && (
                                    <span><span className="text-slate-500 dark:text-slate-400">Steps </span><span className="font-medium text-slate-800 dark:text-slate-200">{entry.steps.toLocaleString()}</span></span>
                                  )}
                                  {entry.calories != null && (
                                    <span><span className="text-slate-500 dark:text-slate-400">Cal </span><span className="font-medium text-slate-800 dark:text-slate-200">{entry.calories}</span></span>
                                  )}
                                  {entry.distanceKm != null && entry.distanceKm > 0 && (
                                    <span><span className="text-slate-500 dark:text-slate-400">Dist </span><span className="font-medium text-slate-800 dark:text-slate-200">{entry.distanceKm.toFixed(2)} km</span></span>
                                  )}
                                  {entry.moveMinutes != null && entry.moveMinutes > 0 && (
                                    <span><span className="text-slate-500 dark:text-slate-400">Move </span><span className="font-medium text-slate-800 dark:text-slate-200">{entry.moveMinutes} min</span></span>
                                  )}
                                  {entry.heartPoints != null && entry.heartPoints > 0 && (
                                    <span><span className="text-slate-500 dark:text-slate-400">Heart pts </span><span className="font-medium text-slate-800 dark:text-slate-200">{entry.heartPoints}</span></span>
                                  )}
                                  {entry.workout && (
                                    <span><span className="text-slate-500 dark:text-slate-400">Workout </span><span className="font-medium text-slate-800 dark:text-slate-200">{entry.workout}{entry.duration != null ? ` (${entry.duration} min)` : ''}</span></span>
                                  )}
                                  {entry.notes && (
                                    <span className="w-full text-xs text-slate-500 dark:text-slate-400">{entry.notes}</span>
                                  )}
                                </div>
                                <div className="ml-3 flex flex-shrink-0 gap-1">
                                  <button
                                    onClick={() => {
                                      setSelectedDate(entry.date);
                                      setEditing(entry);
                                      setForm(entry);
                                      setViewMode('today');
                                    }}
                                    className="rounded px-2 py-1 text-xs text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-900/20"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(entry.id)}
                                    className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                                  >
                                    Del
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>

            {/* Bottom pagination */}
            {sortedDates.length > HISTORY_PAGE_SIZE && (() => {
              const totalPages = Math.ceil(sortedDates.length / HISTORY_PAGE_SIZE);
              const goTo = (p: number) => { setHistoryPage(p); setExpandedDate(null); };

              // Build page items: always show first, last, current and its neighbours; fill gaps with '...'
              const pages: (number | '...')[] = [];
              const addPage = (p: number) => { if (!pages.includes(p)) pages.push(p); };
              addPage(0);
              if (historyPage > 2) pages.push('...');
              for (let p = Math.max(1, historyPage - 1); p <= Math.min(totalPages - 2, historyPage + 1); p++) addPage(p);
              if (historyPage < totalPages - 3) pages.push('...');
              if (totalPages > 1) addPage(totalPages - 1);

              return (
                <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-700">
                  <button
                    onClick={() => goTo(Math.max(0, historyPage - 1))}
                    disabled={historyPage === 0}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-30 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Prev
                  </button>

                  <div className="flex items-center gap-1">
                    {pages.map((item, idx) =>
                      item === '...' ? (
                        <span key={`ellipsis-${idx}`} className="px-1 text-sm text-slate-400 dark:text-slate-500">
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          onClick={() => goTo(item)}
                          className={`h-8 w-8 rounded-lg text-sm font-medium transition ${
                            item === historyPage
                              ? 'bg-primary-600 text-white shadow-sm'
                              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'
                          }`}
                        >
                          {item + 1}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    onClick={() => goTo(Math.min(totalPages - 1, historyPage + 1))}
                    disabled={historyPage === totalPages - 1}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-30 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
                  >
                    Next
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Statistics View */}
      {viewMode === 'stats' && (
        <div className="space-y-6">
          {entries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-800">
              <p className="text-slate-500 dark:text-slate-400">No fitness data yet. Start tracking to see statistics!</p>
            </div>
          ) : (
            <>
              {/* KPI cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {[
                  { label: 'Total Steps', value: totalSteps.toLocaleString(), sub: `avg ${avgSteps.toLocaleString()}/day`, color: 'from-blue-500 to-blue-600', icon: '👟' },
                  { label: 'Total Calories', value: totalCalories.toLocaleString(), sub: `${entries.filter(e => (e.calories||0)>0).length} days tracked`, color: 'from-orange-500 to-orange-600', icon: '🔥' },
                  { label: 'Total Distance', value: `${totalDistanceKm.toFixed(1)} km`, sub: `≈ ${(totalDistanceKm / 42.195).toFixed(1)} marathons`, color: 'from-green-500 to-green-600', icon: '📍' },
                  { label: 'Move Minutes', value: totalMoveMinutes.toLocaleString(), sub: `${(totalMoveMinutes / 60).toFixed(1)} hours total`, color: 'from-purple-500 to-purple-600', icon: '⏱' },
                  { label: 'Workouts', value: workoutCount.toString(), sub: `${totalWorkoutMinutes} mins total`, color: 'from-pink-500 to-pink-600', icon: '💪' },
                  { label: 'Heart Points', value: totalHeartPoints.toLocaleString(), sub: `${entries.filter(e => (e.heartPoints||0)>0).length} active days`, color: 'from-red-500 to-red-600', icon: '❤️' },
                  ...(avgWeight > 0 ? [{ label: 'Avg Weight', value: `${avgWeight.toFixed(1)} kg`, sub: `${weightEntries.length} measurements`, color: 'from-teal-500 to-teal-600', icon: '⚖️' }] : []),
                  { label: 'Days Tracked', value: entries.length.toString(), sub: `since ${new Date(entries[entries.length - 1]?.date || '').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`, color: 'from-slate-500 to-slate-600', icon: '📅' },
                ].map((kpi) => (
                  <div key={kpi.label} className={`rounded-xl bg-gradient-to-br ${kpi.color} p-4 text-white shadow-sm`}>
                    <div className="mb-1 text-xl">{kpi.icon}</div>
                    <p className="text-2xl font-bold leading-tight">{kpi.value}</p>
                    <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-white/80">{kpi.label}</p>
                    <p className="mt-1 text-xs text-white/70">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* ── CHART SECTION with range toggle ── */}
              <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                {/* Header + Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-700">
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">Activity Overview</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {chartRange === 'today'
                        ? new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
                        : `Last ${chartRange} days`}
                    </p>
                  </div>
                  <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
                    {(['today', 7, 15, 30] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setChartRange(r)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                          chartRange === r
                            ? 'bg-primary-600 text-white shadow-sm'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {r === 'today' ? 'Today' : `${r}D`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* TODAY view — big stat cards */}
                {chartRange === 'today' && (
                  <div className="p-5">
                    {!todayStats.steps && !todayStats.calories && !todayStats.distanceKm && !todayStats.moveMinutes && !todayStats.heartPoints && !todayStats.weight ? (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="text-4xl mb-2">📊</div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">No data for today yet.</p>
                        <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Sync Google Fit or log an entry on the Today tab.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {[
                          { label: 'Steps', value: todayStats.steps > 0 ? todayStats.steps.toLocaleString() : '—', icon: '👟', color: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300', sub: todayStats.steps > 0 ? `${Math.round((todayStats.steps / 10000) * 100)}% of 10k goal` : 'No data' },
                          { label: 'Calories', value: todayStats.calories > 0 ? `${todayStats.calories.toLocaleString()} kcal` : '—', icon: '🔥', color: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-700 dark:text-orange-300', sub: todayStats.calories > 0 ? 'burned today' : 'No data' },
                          { label: 'Distance', value: todayStats.distanceKm > 0 ? `${todayStats.distanceKm.toFixed(2)} km` : '—', icon: '📍', color: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-300', sub: todayStats.distanceKm > 0 ? `${(todayStats.distanceKm * 1000).toFixed(0)} m` : 'No data' },
                          { label: 'Move Min', value: todayStats.moveMinutes > 0 ? `${todayStats.moveMinutes} min` : '—', icon: '⏱', color: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-700 dark:text-purple-300', sub: todayStats.moveMinutes > 0 ? `${Math.round((todayStats.moveMinutes / 30) * 100)}% of 30 min goal` : 'No data' },
                          { label: 'Heart Pts', value: todayStats.heartPoints > 0 ? todayStats.heartPoints.toLocaleString() : '—', icon: '❤️', color: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-300', sub: todayStats.heartPoints > 0 ? 'heart points' : 'No data' },
                          ...(todayStats.weight ? [{ label: 'Weight', value: `${todayStats.weight} kg`, icon: '⚖️', color: 'bg-teal-50 dark:bg-teal-900/20', text: 'text-teal-700 dark:text-teal-300', sub: 'measured today' }] : []),
                        ].map((stat) => (
                          <div key={stat.label} className={`rounded-xl ${stat.color} p-4`}>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-lg">{stat.icon}</span>
                              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{stat.label}</span>
                            </div>
                            <p className={`text-xl font-bold ${stat.text}`}>{stat.value}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.sub}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* RANGE view — bar charts */}
                {chartRange !== 'today' && (
                  <div className="space-y-1 divide-y divide-slate-100 dark:divide-slate-700">

                    {/* Steps chart */}
                    <div className="px-5 py-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">👟 Steps</span>
                        {maxStepsChart > 1 && <span className="text-xs text-slate-400">max {maxStepsChart.toLocaleString()}</span>}
                      </div>
                      {maxStepsChart <= 1 ? (
                        <p className="text-xs text-slate-400 dark:text-slate-500">No step data in this range.</p>
                      ) : (
                        <div className="flex items-end gap-px" style={{ height: '100px' }}>
                          {chartData.map((day) => {
                            const pct = day.steps > 0 ? Math.max(5, Math.round((day.steps / maxStepsChart) * 100)) : 0;
                            const isToday = day.date === todayStr;
                            return (
                              <div key={day.date} className="group relative flex flex-1 flex-col items-center gap-1">
                                <div className="pointer-events-none absolute bottom-full mb-1 hidden whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white shadow-lg group-hover:block dark:bg-slate-600 z-10">
                                  {day.label}<br />{day.steps > 0 ? `${day.steps.toLocaleString()} steps` : 'No data'}
                                </div>
                                <div className="w-full flex-1 flex items-end">
                                  <div
                                    className={`w-full rounded-t-sm transition-all ${isToday ? 'bg-primary-500' : day.steps > 0 ? 'bg-blue-400 dark:bg-blue-500' : 'bg-slate-100 dark:bg-slate-700/60'}`}
                                    style={{ height: day.steps > 0 ? `${pct}%` : '3px' }}
                                  />
                                </div>
                                {(chartRange === 7 || (chartRange === 15 && parseInt(day.shortLabel) % 3 === 1) || (chartRange === 30 && parseInt(day.shortLabel) % 5 === 1) || isToday) && (
                                  <span className={`text-[8px] leading-none ${isToday ? 'font-bold text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500'}`}>
                                    {day.shortLabel}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Calories chart */}
                    <div className="px-5 py-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">🔥 Calories</span>
                        {maxCaloriesChart > 1 && <span className="text-xs text-slate-400">max {maxCaloriesChart.toLocaleString()} kcal</span>}
                      </div>
                      {maxCaloriesChart <= 1 ? (
                        <p className="text-xs text-slate-400 dark:text-slate-500">No calorie data in this range.</p>
                      ) : (
                        <div className="flex items-end gap-px" style={{ height: '80px' }}>
                          {chartData.map((day) => {
                            const pct = day.calories > 0 ? Math.max(5, Math.round((day.calories / maxCaloriesChart) * 100)) : 0;
                            const isToday = day.date === todayStr;
                            return (
                              <div key={day.date} className="group relative flex flex-1 flex-col items-center">
                                <div className="pointer-events-none absolute bottom-full mb-1 hidden whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white shadow-lg group-hover:block dark:bg-slate-600 z-10">
                                  {day.label}<br />{day.calories > 0 ? `${day.calories} kcal` : 'No data'}
                                </div>
                                <div className="w-full flex-1 flex items-end">
                                  <div
                                    className={`w-full rounded-t-sm transition-all ${isToday ? 'bg-primary-500' : day.calories > 0 ? 'bg-orange-400 dark:bg-orange-500' : 'bg-slate-100 dark:bg-slate-700/60'}`}
                                    style={{ height: day.calories > 0 ? `${pct}%` : '3px' }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Distance chart */}
                    <div className="px-5 py-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">📍 Distance</span>
                        {maxDistanceChart > 0 && <span className="text-xs text-slate-400">max {maxDistanceChart.toFixed(2)} km</span>}
                      </div>
                      {maxDistanceChart <= 0 ? (
                        <p className="text-xs text-slate-400 dark:text-slate-500">No distance data in this range.</p>
                      ) : (
                        <div className="flex items-end gap-px" style={{ height: '80px' }}>
                          {chartData.map((day) => {
                            const pct = day.distanceKm > 0 ? Math.max(5, Math.round((day.distanceKm / maxDistanceChart) * 100)) : 0;
                            const isToday = day.date === todayStr;
                            return (
                              <div key={day.date} className="group relative flex flex-1 flex-col items-center">
                                <div className="pointer-events-none absolute bottom-full mb-1 hidden whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white shadow-lg group-hover:block dark:bg-slate-600 z-10">
                                  {day.label}<br />{day.distanceKm > 0 ? `${day.distanceKm.toFixed(2)} km` : 'No data'}
                                </div>
                                <div className="w-full flex-1 flex items-end">
                                  <div
                                    className={`w-full rounded-t-sm transition-all ${isToday ? 'bg-primary-500' : day.distanceKm > 0 ? 'bg-green-400 dark:bg-green-500' : 'bg-slate-100 dark:bg-slate-700/60'}`}
                                    style={{ height: day.distanceKm > 0 ? `${pct}%` : '3px' }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>

              {/* Personal bests + recent workouts */}
              <div className="grid gap-4 lg:grid-cols-2">
                {/* Personal bests */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
                  <h3 className="mb-4 font-semibold text-slate-800 dark:text-slate-200">Personal Bests</h3>
                  <div className="space-y-3">
                    {bestStepsEntry && (bestStepsEntry.steps || 0) > 0 && (
                      <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 dark:bg-blue-900/20">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-blue-600 dark:text-blue-400">Best Steps Day</p>
                          <p className="text-xl font-bold text-slate-800 dark:text-slate-200">{(bestStepsEntry.steps || 0).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            {new Date(bestStepsEntry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                          <span className="text-2xl">🏆</span>
                        </div>
                      </div>
                    )}
                    {bestCaloriesEntry && (bestCaloriesEntry.calories || 0) > 0 && (
                      <div className="flex items-center justify-between rounded-lg bg-orange-50 px-4 py-3 dark:bg-orange-900/20">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Most Calories</p>
                          <p className="text-xl font-bold text-slate-800 dark:text-slate-200">{(bestCaloriesEntry.calories || 0).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            {new Date(bestCaloriesEntry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                          <span className="text-2xl">🔥</span>
                        </div>
                      </div>
                    )}
                    {(!bestStepsEntry || !bestCaloriesEntry) && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">Log more data to see personal bests.</p>
                    )}
                  </div>
                </div>

                {/* Recent workouts */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
                  <h3 className="mb-4 font-semibold text-slate-800 dark:text-slate-200">Recent Workouts</h3>
                  {workoutCount === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No workouts logged yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {entries.filter((e) => e.workout).slice(0, 6).map((e) => (
                        <div key={e.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-700">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{e.workout}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {new Date(e.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </p>
                          </div>
                          {e.duration != null && e.duration > 0 && (
                            <span className="ml-2 flex-shrink-0 rounded-full bg-pink-100 px-2.5 py-0.5 text-xs font-semibold text-pink-700 dark:bg-pink-900/30 dark:text-pink-300">
                              {e.duration} min
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
