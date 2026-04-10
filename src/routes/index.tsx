import App from "@/App";
import Pomodoro from "@/pages/Pomodoro/Pomodoro";
import { createBrowserRouter } from "react-router-dom";
import BreakOverlay from "../pages/Break";
import FocusOverlay from "../pages/Pomodoro/components/Focus";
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
      {
        path: "/settings",
        element: <Settings />,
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
]);

export default router;

export const mainRoute: RouteConfig[] = [
  {
    path: "/",
    title: "番茄钟",
  },
];
