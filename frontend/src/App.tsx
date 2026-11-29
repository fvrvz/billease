import { Component, createSignal, createEffect, onCleanup, Show } from "solid-js";
import { Menu, Store } from "lucide-solid";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginPage } from "./components/LoginPage";
import { Sidebar } from "./components/Sidebar";
import { POSRegister } from "./components/POSRegister";
import { SalesLedger } from "./components/SalesLedger";
import { ProductCatalog } from "./components/ProductCatalog";
import { CustomerKhata } from "./components/CustomerKhata";
import { CouponLoyalty } from "./components/CouponLoyalty";
import { StoreSettings } from "./components/StoreSettings";
import { SuperAdminDashboard } from "./components/SuperAdminDashboard";
import { CashierManagement } from "./components/CashierManagement";
import { ThermalReceiptModal } from "./components/ThermalReceiptModal";
import { UpiQrModal } from "./components/UpiQrModal";
import { Invoice } from "./types";

const AppShell: Component = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Show when={isAuthenticated()} fallback={<LoginPage />}>
      <AuthenticatedApp />
    </Show>
  );
};

const AuthenticatedApp: Component = () => {
  const { isSuperAdmin, tenant } = useAuth();
  // Super admin lands on their own screen; everyone else starts at POS
  const [activeTab, setActiveTab] = createSignal(isSuperAdmin() ? "superadmin" : "pos");
  const [mobileNavOpen, setMobileNavOpen] = createSignal(false);
  const [isNavigating, setIsNavigating] = createSignal(false);
  let navTimer: ReturnType<typeof setTimeout> | undefined;

  const switchTab = (tab: string) => {
    if (tab === activeTab()) return;
    setActiveTab(tab);
    setIsNavigating(true);
    if (navTimer) clearTimeout(navTimer);
    navTimer = setTimeout(() => setIsNavigating(false), 250);
  };

  onCleanup(() => {
    if (navTimer) clearTimeout(navTimer);
  });

  createEffect(() => {
    if (isSuperAdmin() && activeTab() !== "superadmin") {
      setActiveTab("superadmin");
    }
  });
  const [activeInvoice, setActiveInvoice] = createSignal<Invoice | null>(null);
  const [upiData, setUpiData] = createSignal<{
    amount: number;
    upiUri: string;
  } | null>(null);

  const openUpiModal = (amount: number, upiUri: string) => {
    setUpiData({ amount, upiUri });
  };

  return (
    <div class="flex h-dvh w-full overflow-hidden bg-slate-100">
      <Show when={isNavigating()}>
        <div
          role="progressbar"
          aria-label="Navigating"
          class="fixed top-0 left-0 right-0 z-50 h-1 bg-emerald-500/20 overflow-hidden pointer-events-none"
        >
          <div class="h-full w-full bg-emerald-500 animate-pulse origin-left" />
        </div>
      </Show>

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab()}
        setActiveTab={switchTab}
        isOpen={mobileNavOpen()}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Main Content Area */}
      <div class="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile Top Bar */}
        <header class="md:hidden shrink-0 flex items-center justify-between gap-3 px-3 py-2 bg-slate-900 text-white border-b border-slate-800">
          <div class="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              class="min-w-11 min-h-11 flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            >
              <Menu class="w-5 h-5" />
            </button>
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
                <Store class="w-4 h-4 text-emerald-400" />
              </div>
              <span class="font-bold text-sm truncate">
                {isSuperAdmin() ? "Billease Platform" : tenant()?.name || "Billease"}
              </span>
            </div>
          </div>
          <span class="text-xs font-mono uppercase tracking-wider px-2 py-1 rounded-lg bg-slate-800 text-emerald-400 shrink-0">
            {activeTab()}
          </span>
        </header>

        {/* Page Body */}
        <main class="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 min-w-0">
          <Show when={activeTab() === "pos"}>
            <POSRegister
              onBillGenerated={(inv) => setActiveInvoice(inv)}
              openUpiModal={openUpiModal}
            />
          </Show>

          <Show when={activeTab() === "sales"}>
            <SalesLedger onSelectInvoice={(inv) => setActiveInvoice(inv)} />
          </Show>

          <Show when={activeTab() === "products"}>
            <ProductCatalog />
          </Show>

          <Show when={activeTab() === "khata"}>
            <CustomerKhata />
          </Show>

          <Show when={activeTab() === "coupons"}>
            <CouponLoyalty />
          </Show>

          <Show when={activeTab() === "settings"}>
            <StoreSettings />
          </Show>

          <Show when={activeTab() === "cashiers"}>
            <CashierManagement />
          </Show>

          <Show when={activeTab() === "superadmin"}>
            <SuperAdminDashboard />
          </Show>
        </main>
      </div>

      {/* Modals */}
      <Show when={activeInvoice()}>
        <ThermalReceiptModal
          invoice={activeInvoice()!}
          onClose={() => setActiveInvoice(null)}
        />
      </Show>

      <Show when={upiData()}>
        <UpiQrModal
          amount={upiData()!.amount}
          upiUri={upiData()!.upiUri}
          onClose={() => setUpiData(null)}
        />
      </Show>
    </div>
  );
};

export const App: Component = () => {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
};
