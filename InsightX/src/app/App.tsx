import { Link } from "react-router";
import { Card } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { BarChart3, TrendingUp, Award, FileBarChart } from "lucide-react";
import { RouterProvider } from "react-router";
import { router } from "./routes";

export default function App() {
  return <RouterProvider router={router} />;
}