import { Navigate, Route, Routes } from 'react-router-dom';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { ChatView } from './components/chat/ChatView';
import { AppShell } from './components/layout/AppShell';
import { MemoryView } from './components/memory/MemoryView';
import { UsageView } from './components/usage/UsageView';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/chat" replace />} />
      <Route
        path="/chat"
        element={
          <AppShell title="Investigation Chat">
            <ChatView />
          </AppShell>
        }
      />
      <Route
        path="/memory"
        element={
          <AppShell title="Memory Management">
            <MemoryView />
          </AppShell>
        }
      />
      <Route
        path="/usage"
        element={
          <AppShell title="Usage Overview">
            <UsageView />
          </AppShell>
        }
      />
      <Route
        path="/analytics"
        element={
          <AppShell title="Analytics">
            <AnalyticsView />
          </AppShell>
        }
      />
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
}
