import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/dashboard/Dashboard";
import TimerList from "./pages/timer/TimerList";
import TimerForm from "./pages/timer/TimerForm";
import Analytics from "./pages/analytics/Analytics";
import NotFound from "./pages/common/NotFound";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/timers" element={<TimerList />} />
      <Route path="/timers/new" element={<TimerForm />} />
      <Route path="/timers/:id/edit" element={<TimerForm />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
