import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  Dispatch,
  SetStateAction,
} from 'react';
import { isSameDay, startOfDay } from 'date-fns';
import {
  WorkoutDay,
  UserProfile,
  defaultWorkouts,
  defaultProfile,
  ensureWorkoutAlternates,
} from '../data/initialData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  validateImport,
  SCHEMA_VERSION,
} from '../utils/validateImport';
import type {
  DailyTracking,
  ProgressEntry,
  ReminderSettings,
} from '../utils/validateImport';

export type {
  DailyTracking,
  ExerciseTracking,
  ProgressEntry,
  ReminderSettings,
} from '../utils/validateImport';

const STORAGE_KEYS = {
  workouts: 'fit_workouts',
  tracking: 'fit_tracking',
  progress: 'fit_progress',
  reminders: 'fit_reminders',
  profile: 'fit_profile',
} as const;

const defaultReminders: ReminderSettings = {
  workoutReminderTime: '18:30',
  proteinReminderTime: '21:00',
  creatineReminderTime: '21:00',
  mealPrepReminderDay: 'Sunday',
  waterReminderEnabled: true,
};

type AppContextType = {
  workouts: WorkoutDay[];
  setWorkouts: Dispatch<SetStateAction<WorkoutDay[]>>;
  tracking: Record<string, DailyTracking>;
  setTracking: Dispatch<SetStateAction<Record<string, DailyTracking>>>;
  progress: ProgressEntry[];
  setProgress: Dispatch<SetStateAction<ProgressEntry[]>>;
  reminders: ReminderSettings;
  setReminders: Dispatch<SetStateAction<ReminderSettings>>;
  profile: UserProfile;
  setProfile: Dispatch<SetStateAction<UserProfile>>;
  // The day the user is currently reviewing. Lives here (not in
  // DashboardTab) so the Workouts and Progress tabs can read/write the
  // same date when the user is back-filling a missed day. Defaults to
  // today on mount.
  selectedDate: Date;
  setSelectedDate: Dispatch<SetStateAction<Date>>;
  resetToDefaults: () => void;
  exportData: () => string;
  importData: (jsonString: string) => void; // throws on validation failure
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workouts, setWorkouts] = useLocalStorage<WorkoutDay[]>(
    STORAGE_KEYS.workouts,
    defaultWorkouts,
  );
  const [tracking, setTracking] = useLocalStorage<Record<string, DailyTracking>>(
    STORAGE_KEYS.tracking,
    {},
  );
  const [progress, setProgress] = useLocalStorage<ProgressEntry[]>(
    STORAGE_KEYS.progress,
    [],
  );
  const [reminders, setReminders] = useLocalStorage<ReminderSettings>(
    STORAGE_KEYS.reminders,
    defaultReminders,
  );
  const [profile, setProfile] = useLocalStorage<UserProfile>(
    STORAGE_KEYS.profile,
    defaultProfile,
  );
  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    startOfDay(new Date()),
  );
  // Midnight rollover while the app stays open: move "today" forward (and the
  // selection with it, if the user was on today) and re-render so every
  // isSameDay(day, new Date()) check picks up the new date.
  const todayRef = useRef(startOfDay(new Date()));
  const [, forceRender] = useState(0);
  useEffect(() => {
    const tick = () => {
      const now = startOfDay(new Date());
      const prev = todayRef.current;
      if (isSameDay(now, prev)) return;
      todayRef.current = now;
      setSelectedDate(sel => (isSameDay(sel, prev) ? now : sel));
      forceRender(n => n + 1);
    };
    const timer = window.setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  const normalizedWorkouts = useMemo(
    () => ensureWorkoutAlternates(workouts),
    [workouts],
  );

  useEffect(() => {
    if (normalizedWorkouts !== workouts) {
      setWorkouts(normalizedWorkouts);
    }
  }, [normalizedWorkouts, setWorkouts, workouts]);

  const resetToDefaults = () => {
    if (
      typeof window === 'undefined' ||
      window.confirm('Reset all data to defaults? This cannot be undone.')
    ) {
      setWorkouts(defaultWorkouts);
      setTracking({});
      setProgress([]);
      setReminders(defaultReminders);
      setProfile(defaultProfile);
      // Bring the dashboard back to today; otherwise the user is left
      // reviewing whatever past day was selected before the reset.
      setSelectedDate(startOfDay(new Date()));
    }
  };

  const exportData = () => {
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      workouts,
      tracking,
      progress,
      reminders,
      profile,
    };
    return JSON.stringify(payload, null, 2);
  };

  // Throws Error with a human-readable message if the file is malformed.
  // Caller is responsible for catching and surfacing the message in UI.
  const importData = (jsonString: string) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      throw new Error('File is not valid JSON.');
    }
    const data = validateImport(parsed); // throws ImportValidationError on failure
    setWorkouts(data.workouts);
    setTracking(data.tracking);
    setProgress(data.progress);
    setReminders(data.reminders);
    setProfile(data.profile);
  };

  return (
    <AppContext.Provider
      value={{
        workouts: normalizedWorkouts, setWorkouts,
        tracking, setTracking,
        progress, setProgress,
        reminders, setReminders,
        profile, setProfile,
        selectedDate, setSelectedDate,
        resetToDefaults, exportData, importData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
