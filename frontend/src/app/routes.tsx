import { createBrowserRouter } from "react-router";
import Landing from "./Landing";
import Home from "./Home";
import Dashboard from "./templates/Template3";
import UserLogin from "./UserLogin";
import StudentDashboard from "./StudentDashboard";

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
  {
    path: "/user",
    Component: UserLogin,
  },
  {
    path: "/student-dashboard",
    Component: StudentDashboard,
  },
]);
