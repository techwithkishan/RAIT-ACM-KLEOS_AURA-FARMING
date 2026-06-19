import { createBrowserRouter } from "react-router";
import Landing from "./Landing";
import Home from "./Home";
import Dashboard from "./templates/Template3";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Landing,
  },
  {
    path: "/upload",
    Component: Home,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
]);
