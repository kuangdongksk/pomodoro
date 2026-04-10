import { Provider } from "jotai";
import React from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import router from "./routes";
import api from "./services/api";
import { serviceOptions } from "./services/index.defs";
import { Toaster } from "./components/ui/sonner";
import "./index.css";

serviceOptions.axios = api;

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Provider>
      <DndProvider backend={HTML5Backend}>
        <Toaster position="top-center" />
        <RouterProvider router={router} />
      </DndProvider>
    </Provider>
  </React.StrictMode>
);
