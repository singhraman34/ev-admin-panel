import { MainLayout } from "@/components/layout/MainLayout";
import { AdminPage } from "@/pages/AdminPage";
import { AlertsPage } from "@/pages/AlertsPage";
import { ConnectorsPage } from "@/pages/ConnectorsPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { PricingPage } from "@/pages/PricingPage";
import { RemoteControlPage } from "@/pages/RemoteControlPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { StationsPage } from "@/pages/StationsPage";
import { TransactionsPage } from "@/pages/TransactionsPage";
import { UserDetailPage } from "@/pages/UserDetailPage";
import { UsersPage } from "@/pages/UsersPage";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute();

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <MainLayout>
      <DashboardPage />
    </MainLayout>
  ),
});
const stationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/stations",
  component: () => (
    <MainLayout>
      <StationsPage />
    </MainLayout>
  ),
});
const connectorsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/stations/$id/connectors",
  component: () => (
    <MainLayout>
      <ConnectorsPage />
    </MainLayout>
  ),
});
const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/users",
  component: () => (
    <MainLayout>
      <UsersPage />
    </MainLayout>
  ),
});
const userDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/users/$id",
  component: () => (
    <MainLayout>
      <UserDetailPage />
    </MainLayout>
  ),
});
const transactionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/transactions",
  component: () => (
    <MainLayout>
      <TransactionsPage />
    </MainLayout>
  ),
});
const pricingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pricing",
  component: () => (
    <MainLayout>
      <PricingPage />
    </MainLayout>
  ),
});
const remoteControlRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/remote-control",
  component: () => (
    <MainLayout>
      <RemoteControlPage />
    </MainLayout>
  ),
});
const alertsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/alerts",
  component: () => (
    <MainLayout>
      <AlertsPage />
    </MainLayout>
  ),
});
const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reports",
  component: () => (
    <MainLayout>
      <ReportsPage />
    </MainLayout>
  ),
});
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: () => (
    <MainLayout>
      <AdminPage />
    </MainLayout>
  ),
});
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: () => (
    <MainLayout>
      <SettingsPage />
    </MainLayout>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  stationsRoute,
  connectorsRoute,
  usersRoute,
  userDetailRoute,
  transactionsRoute,
  pricingRoute,
  remoteControlRoute,
  alertsRoute,
  reportsRoute,
  adminRoute,
  settingsRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
