import { BrowserRouter } from "react-router-dom";
import { NavigationMenu } from "@shopify/app-bridge-react";
import { AppProvider as PolarisProvider } from "@shopify/polaris";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import enTranslations from "@shopify/polaris/locales/en.json";
import Routes from "./Routes";
import { AppBridgeProvider } from "./components/providers/AppBridgeProvider";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export default function App() {
  return (
    <PolarisProvider i18n={enTranslations}>
      <BrowserRouter>
        <AppBridgeProvider>
          <QueryClientProvider client={queryClient}>
            <NavigationMenu
              navigationLinks={[
                {
                  label: "Dashboard",
                  destination: "/",
                },
                {
                  label: "Timers",
                  destination: "/timers",
                },
                {
                  label: "Analytics",
                  destination: "/analytics",
                },
              ]}
            />
            <Routes />
          </QueryClientProvider>
        </AppBridgeProvider>
      </BrowserRouter>
    </PolarisProvider>
  );
}