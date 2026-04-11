import App from "@/App";
import Pomodoro from "@/pages/Pomodoro/Pomodoro";
import { createBrowserRouter } from "react-router-dom";
import Break from "../pages/Break";
import Focus from "../pages/Pomodoro/components/Focus";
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
    path: "/break",
    element: <Break />,
  },
  {
    path: "/focus",
    element: <Focus />,
  },
]);

export default router;

export const mainRoute: RouteConfig[] = [
  {
    path: "/",
    title: "番茄钟",
  },
];
