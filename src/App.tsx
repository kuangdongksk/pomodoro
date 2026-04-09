import { Toaster } from "@/components/ui/sonner";
import { Outlet } from "react-router-dom";
import "./App.less";

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      <main className="w-full h-screen overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default App;
