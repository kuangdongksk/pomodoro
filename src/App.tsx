import { VideoBackground } from "@/components/VideoBackground";
import { Toaster } from "@/components/ui/sonner";
import { Outlet } from "react-router-dom";
import "./App.css";

function App() {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* 全局视频背景 */}
      <VideoBackground
        overlayOpacity={0.35}
        fullscreen={false}
        className="fixed inset-0"
      >
        {/* 应用内容 */}
        <div className="relative z-10 w-full h-full overflow-auto">
          <Toaster />
          <main className="w-full">
            <Outlet />
          </main>
        </div>
      </VideoBackground>
    </div>
  );
}

export default App;
