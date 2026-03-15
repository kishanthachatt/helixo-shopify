import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import TimerList from "./pages/TimerList";
import TimerForm from "./pages/TimerForm";
import Analytics from "./pages/Analytics";
import NotFound from "./pages/NotFound";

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