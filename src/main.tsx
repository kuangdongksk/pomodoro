import { Provider } from "jotai";
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import "./index.css";
import router from "./routes";
import api from "./services/api";
import { serviceOptions } from "./services/index.defs";

serviceOptions.axios = api;

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Provider>
      <Toaster position="top-center" />
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>,
);
