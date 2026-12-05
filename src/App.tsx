import { useEffect, useState } from 'react';
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './layouts/AppShell';
import { HomePage } from './pages/HomePage';
import { OnboardingPage } from './pages/OnboardingPage';
import { SplashScreen } from './pages/SplashScreen';
import { ActivityDetailPage, ChallengeDetailPage, ChallengesPage, LibraryPage, MovePage, RecoveryPage, TimerPage, WalkFormPage, WalkHistoryPage } from './pages/move';
import { ExerciseDetailPage, ExerciseLibraryPage, RecordsPage, TemplateDetailPage, TemplateEditPage, TrainPage, WorkoutDetailPage, WorkoutHistoryPage, WorkoutLoggerPage } from './pages/train';
import { HabitDetailPage, HabitFormPage, HabitsPage } from './pages/habits';
import { GoalDetailPage, GoalFormPage, GoalsPage } from './pages/goals';
import { PlanPage } from './pages/plan';
import { JournalEntryPage, JournalPage } from './pages/journal';
import { AchievementsPage, ProgressPage } from './pages/progress';
import { DataPage, HelpPage, PrivacyPage, ProfileEditPage, ProfilePage } from './pages/profile';
import { Toaster } from './components/kit';
import { useAppData } from './data/store';
import { useTheme } from './hooks/useTheme';
import { setupNative } from './lib/native';

// The look-only web preview runs inside a Claude artifact frame, so it keeps
// navigation in memory instead of the address bar.
const Router = __IS_PREVIEW__ ? MemoryRouter : BrowserRouter;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  useTheme(); // applies the saved appearance on every screen
  const data = useAppData();
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem('ya-splash-seen') !== '1';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    setupNative();
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(
      () => {
        try {
          sessionStorage.setItem('ya-splash-seen', '1');
        } catch {
          /* ignore */
        }
        setShowSplash(false);
      },
      reduce ? 300 : 1400,
    );
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  if (showSplash) return <SplashScreen />;
  if (!data.profile)
    return (
      <>
        <OnboardingPage />
        <Toaster />
      </>
    );

  return (
    <Router>
      <ScrollToTop />
      <Toaster />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="move" element={<MovePage />} />
          <Route path="move/walk/new" element={<WalkFormPage />} />
          <Route path="move/walk/:id" element={<WalkFormPage />} />
          <Route path="move/walks" element={<WalkHistoryPage />} />
          <Route path="move/challenges" element={<ChallengesPage />} />
          <Route path="move/challenge/:slug" element={<ChallengeDetailPage />} />
          <Route path="move/library" element={<LibraryPage />} />
          <Route path="move/activity/:slug" element={<ActivityDetailPage />} />
          <Route path="move/timer" element={<TimerPage />} />
          <Route path="recovery" element={<RecoveryPage />} />
          <Route path="train" element={<TrainPage />} />
          <Route path="train/log" element={<WorkoutLoggerPage />} />
          <Route path="train/template/new" element={<TemplateEditPage />} />
          <Route path="train/template/:id" element={<TemplateDetailPage />} />
          <Route path="train/template/:id/edit" element={<TemplateEditPage />} />
          <Route path="train/workout/:id" element={<WorkoutDetailPage />} />
          <Route path="train/exercises" element={<ExerciseLibraryPage />} />
          <Route path="train/exercise/:slug" element={<ExerciseDetailPage />} />
          <Route path="train/history" element={<WorkoutHistoryPage />} />
          <Route path="train/records" element={<RecordsPage />} />
          <Route path="habits" element={<HabitsPage />} />
          <Route path="habits/new" element={<HabitFormPage />} />
          <Route path="habits/:id" element={<HabitDetailPage />} />
          <Route path="habits/:id/edit" element={<HabitFormPage />} />
          <Route path="goals" element={<GoalsPage />} />
          <Route path="goals/new" element={<GoalFormPage />} />
          <Route path="goals/:id" element={<GoalDetailPage />} />
          <Route path="goals/:id/edit" element={<GoalFormPage />} />
          <Route path="plan" element={<PlanPage />} />
          <Route path="journal" element={<JournalPage />} />
          <Route path="journal/new" element={<JournalEntryPage />} />
          <Route path="journal/:id" element={<JournalEntryPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="profile/edit" element={<ProfileEditPage />} />
          <Route path="profile/data" element={<DataPage />} />
          <Route path="profile/privacy" element={<PrivacyPage />} />
          <Route path="profile/help" element={<HelpPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
