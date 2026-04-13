import { Provider } from "jotai";
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { AppInitializer } from "./components/AppInitializer";
import "./glass.less";
import "./index.css";
import router from "./routes";
import api from "./services/api";
import { serviceOptions } from "./services/index.defs";
import { VideoBackground } from "./components/VideoBackground";

serviceOptions.axios = api;

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Provider>
      <AppInitializer />
      <Toaster position="top-center" />
      <VideoBackground
        overlayOpacity={0.35}
        fullscreen={false}
        className="fixed inset-0"
      >
        <RouterProvider router={router} />
      </VideoBackground>
    </Provider>
  </React.StrictMode>,
);
