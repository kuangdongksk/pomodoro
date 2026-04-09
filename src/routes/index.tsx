import App from "@/App";
import Pomodoro from "@/pages/Pomodoro/Pomodoro";
import { createBrowserRouter } from "react-router-dom";
import BreakOverlay from "../pages/Pomodoro/BreakOverlay";
import FocusOverlay from "../pages/Pomodoro/FocusOverlay";
import Settings from "../pages/Settings/Settings";

export interface RouteConfig {
  path: string;
  title?: string;
  children?: RouteConfig[];
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: <Pomodoro />,
      },
    ],
  },
  {
    path: "/break-overlay",
    element: <BreakOverlay />,
  },
  {
    path: "/focus-overlay",
    element: <FocusOverlay />,
  },
  {
    path: "/settings",
    element: <Settings />,
  },
]);

export default router;

export const mainRoute: RouteConfig[] = [
  {
    path: "/",
    title: "番茄钟",
  },
];
