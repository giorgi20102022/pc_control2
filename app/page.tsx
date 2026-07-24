import Dashboard from "@/components/Dashboard";
import { ToastProvider } from "@/hooks/useToast";

export default function Home() {
  return (
    <ToastProvider>
      <Dashboard />
    </ToastProvider>
  );
}
