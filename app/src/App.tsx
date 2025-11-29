import { Authenticated, Refine, useGetIdentity } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import {
  AuthPage,
  ErrorComponent,
  useNotificationProvider,
} from "@refinedev/antd";
import "@refinedev/antd/dist/reset.css";

import routerBindings, {
  CatchAllNavigate,
  DocumentTitleHandler,
  NavigateToResource,
  UnsavedChangesNotifier,
} from "@refinedev/react-router-v6";
import { dataProvider, liveProvider } from "@refinedev/supabase";
import { App as AntdApp } from "antd";
import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import authProvider from "./authProvider";
import { ColorModeContextProvider } from "./contexts/color-mode";
import { supabaseClient } from "./utility";
import { ControlOutlined, DashboardOutlined, GoogleOutlined, ProjectOutlined, SearchOutlined, UserOutlined } from "@ant-design/icons";
import { NavigateToDashboardOrPortal } from "./components/navigateToDashboardOrPortal";
import OverviewPage from "./pages/overview";
import { UsersList } from "./pages/users";
import { ThemedHeaderV2 } from "./components/layout/header";
import { ThemedSiderV2 } from "./components/layout/sider";
import { ThemedTitleV2 } from "./components/layout/title";
import { CustomersCreate, CustomersEdit, CustomersList, CustomersShow } from "./pages/customers";
import { OrdersList, OrdersCreate, OrdersEdit, OrdersShow } from "./pages/orders";
import { FilteredOrders, GroupedOrders } from "./pages/tracking/filteredOrders";
import { ForgotPasswordPage, LoginPage, RegisterPage, UpdatePasswordPage } from "./components/pages/auth/components";
import { TagsCreate, TagsList } from "./pages/tags";
import { NavigateToCorrectDashboard } from "./components/navigateToCorrectDashboard";
import ComingSoonPage from "./components/pages/comingSoon";
import { TemplatesCreate, TemplatesEdit, TemplatesList } from "./pages/templates";
import SearchPage from "./pages/search";
import { ThemedLayoutV2 } from "./components/layout";
import { UserData } from "./utility/userData";
import { InvoicesCreate, InvoicesEdit, InvoicesList } from "./pages/invoices";
import { CustomerOverview } from "./pages/customer-overview/list";
import { RetouchersCreate, RetouchersList } from "./pages/retouchers";
import { UsersEdit } from "./pages/users/edit";

function App() {

  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ColorModeContextProvider>
          <AntdApp>
            <DevtoolsProvider>
              <Refine
                dataProvider={dataProvider(supabaseClient)}
                liveProvider={liveProvider(supabaseClient)}
                authProvider={authProvider}
                routerProvider={routerBindings}
                notificationProvider={useNotificationProvider}
                resources={
                  [
                    {
                      name: "Overview",
                      list: "/dashboard",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        icon: <DashboardOutlined />,
                        label: "Overview"
                      }
                    },
                    {
                      name: "search",
                      list: "/dashboard/search",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        icon: <SearchOutlined />,
                        label: "Search"
                      }
                    },
                    {
                      name: "Dashboard",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        label: "Dashboard",
                        icon: <ProjectOutlined />,
                      }
                    }, {
                      name: "Inbound Orders",
                      list: "/dashboard/tracking/inbound-orders",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        parent: "Dashboard"
                      }
                    }, {
                      name: "Photo",
                      list: "/dashboard/tracking/photo-orders",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        parent: "Dashboard",
                        label: "Photo",
                      }
                    }, {
                      name: "Retouching",
                      list: "/dashboard/tracking/retouching-orders",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        parent: "Dashboard",
                        label: "Retouching",
                      }
                    }, {
                      name: "Shipping",
                      list: "/dashboard/tracking/shipping-orders",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        parent: "Dashboard",
                        label: "Shipping",
                      }
                    }, {
                      name: "Closed",
                      list: "/dashboard/tracking/closed-orders",
                      meta: {
                        userRoles: ['admin', 'photographer'],
                        parent: "Dashboard",
                        label: "Closed",
                      }
                    }, {
                      name: "manage",
                      meta: {
                        userRoles: ['admin'],
                        label: "Manage",
                        icon: <ControlOutlined />
                      }
                    }, {
                      name: "orders",
                      list: "/dashboard/orders",
                      create: "/dashboard/orders/create",
                      edit: "/dashboard/orders/edit/:id",
                      show: "/dashboard/orders/show/:id",
                      meta: {
                        userRoles: ['admin',],
                        parent: "manage"
                      }
                    },
                    {
                      name: "invoices",
                      list: "/dashboard/invoices",
                      create: "/dashboard/invoices/create",
                      edit: "/dashboard/invoices/edit/:id",
                      meta: {
                        userRoles: ['admin',],
                        parent: "manage"
                      }
                    },
                    {
                      name: "customers",
                      list: "/dashboard/customers",
                      create: "/dashboard/customers/create",
                      edit: "/dashboard/customers/edit/:id",
                      show: "/dashboard/customers/show/:id",
                      meta: {
                        userRoles: ['admin'],
                        parent: "manage"
                      }
                    }, {
                      name: "users",
                      list: "/dashboard/users",
                      edit: "/dashboard/users/edit/:id",
                      meta: {
                        userRoles: ['admin'],
                        admin: true,
                        parent: "manage",
                      }
                    }, {
                      name: "tags",
                      list: "/dashboard/tags",
                      create: "/dashboard/tags/create",
                      meta: {
                        userRoles: ['admin'],
                        parent: "manage"
                      }
                    },
                    {
                      name: "retouchers",
                      list: "/dashboard/retouchers",
                      create: "/dashboard/retouchers/create",
                      meta: {
                        userRoles: ['admin'],
                        parent: "manage"
                      }
                    },
                    {
                      name: "templates",
                      list: "/dashboard/templates",
                      create: "/dashboard/templates/create",
                      edit: "/dashboard/templates/edit/:id",
                      meta: {
                        userRoles: ['admin'],
                        parent: "manage"
                      }
                    }
                  ]
                }
                options={{
                  syncWithLocation: true,
                  warnWhenUnsavedChanges: true,
                  useNewQueryKeys: true,
                  projectId: "hbZZzd-GrgU0s-N2k9EO",
                }}
              >
                <AppRoutes />

                <RefineKbar />
                <UnsavedChangesNotifier />
                {/* <DocumentTitleHandler /> */}
              </Refine>
              <DevtoolsPanel />
            </DevtoolsProvider>
          </AntdApp>
        </ColorModeContextProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}


function AppRoutes() {
  const user = useGetIdentity();
  const userRole = (user.data as UserData)?.app_metadata.userrole;
  return <Routes>
    {/* Public Routes */}
    <Route element={
      <Authenticated key="public-redirect" fallback={<Outlet />}>
        {/* Navigates to resources when authenticated, doesn't show login/register/forgot-passwordpage */}
        <NavigateToResource />
      </Authenticated>
    }>
      <Route path="/login" element={
        <LoginPage
          providers={
            [
              {
                name: "google",
                label: "Sign in with Google",
                icon: (
                  <GoogleOutlined />
                )
              }
            ]
          }
        />
      } />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    </Route>
    <Route path="/update-password" element={<UpdatePasswordPage />} />
    {/* Authenticated Routes */}
    <Route element={
      // fallbacks to login if not authenticated
      <Authenticated key="dashboard" fallback={<CatchAllNavigate to="/login" />}>
        <Outlet />
      </Authenticated>
    }>
      {/* Redirect to Dashboard based on userrole */}
      <Route path="/" element={
        <NavigateToDashboardOrPortal />
      } />
      {/* Dashboard Routes */}
      <Route path="/dashboard" element={
        <NavigateToCorrectDashboard>

          <ThemedLayoutV2
            siderFilter={(item) => item.meta?.userRoles?.includes(userRole) ?? false}
            Header={ThemedHeaderV2}
            Sider={ThemedSiderV2}
            Title={ThemedTitleV2}
            dashboard={true}
          >
            <Outlet />
          </ThemedLayoutV2>
        </NavigateToCorrectDashboard>
      }>
        <Route path="" element={<OverviewPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="users">
          <Route index element={<UsersList />} />
          <Route path="edit/:id" element={<UsersEdit />} />
        </Route>
        <Route path="customers">
          <Route index element={<CustomersList />} />
          <Route path="create" element={<CustomersCreate />} />
          <Route path="edit/:id" element={<CustomersEdit />} />
          <Route path="show/:id" element={<CustomersShow />} />
        </Route>

        <Route path="orders">
          <Route index element={<OrdersList />} />
          <Route path="create" element={<OrdersCreate />} />
          <Route path="edit/:id" element={<OrdersEdit />} />
          <Route path="show/:id" element={<OrdersShow />} />
        </Route>
        <Route path="invoices">
          <Route index element={<InvoicesList />} />
          <Route path="create" element={<InvoicesCreate />} />
          <Route path="edit/:id" element={<InvoicesEdit />} />
        </Route>
        <Route path="tags">
          <Route index element={<TagsList />} />
          <Route path="create" element={<TagsCreate />} />
        </Route>
        <Route path="retouchers">
          <Route index element={<RetouchersList />} />
          <Route path="create" element={<RetouchersCreate />} />
        </Route>
        <Route path="tracking">
          <Route path="inbound-orders" element={<GroupedOrders group={'Inbound'} />} />
          <Route path="photo-orders" element={<GroupedOrders group={"Photo"} />} />
          <Route path="retouching-orders" element={<GroupedOrders group={"Retouching"} />} />
          <Route path="shipping-orders" element={<GroupedOrders group={"Shipping"} />} />
          <Route path="closed-orders" element={<GroupedOrders group={"Closed"} />} />
        </Route>
        <Route path="templates">
          <Route index element={<TemplatesList />} />
          <Route path="create" element={<TemplatesCreate />} />
          <Route path="edit/:id" element={<TemplatesEdit />} />
        </Route>


      </Route>
      {/* Customer Dashboard Routes */}
      <Route path="/portal" element={
        <NavigateToCorrectDashboard>

          <ThemedLayoutV2
            siderFilter={(item) => item.meta?.userRoles?.includes("customer") ?? false}
            Header={ThemedHeaderV2}
            Sider={ThemedSiderV2}
            Title={ThemedTitleV2}
          >
            <Outlet />
          </ThemedLayoutV2>
        </NavigateToCorrectDashboard>
      }>
        <Route path="" element={<CustomerOverview />} />
      </Route>
    </Route>


    {/* Catch All Error pages */}
    <Route element={
      <Authenticated key="error-page">
        <ThemedLayoutV2
          Header={ThemedHeaderV2}
          Sider={ThemedSiderV2}
          Title={ThemedTitleV2}
        >
          <Outlet />
        </ThemedLayoutV2>
      </Authenticated>
    }>
      <Route path="*" element={<ErrorComponent />} />
    </Route>
  </Routes>
}

export default App;
