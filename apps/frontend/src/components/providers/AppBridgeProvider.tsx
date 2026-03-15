import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Provider } from "@shopify/app-bridge-react";

export function AppBridgeProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [appBridgeConfig] = useState(() => {
    const urlParams = new URLSearchParams(location.search);
    const shop = urlParams.get("shop");
    const host = urlParams.get("host") || window.__SHOPIFY_DEV_HOST;

    const apiKey = import.meta.env.VITE_SHOPIFY_API_KEY || window.SHOPIFY_API_KEY || "2e266ab1f1c1c07296d027e0c85e477e";

    // For development, if shop is missing, redirect to auth
    if (!shop && !host) {
      const defaultShop = "helixo-timer-2.myshopify.com";
      window.location.href = `${import.meta.env.VITE_HOST || ''}/api/auth?shop=${defaultShop}`;
      return null;
    }

    return {
      apiKey,
      shop,
      host,
      forceRedirect: true,
    };
  });

  const history = useMemo(
    () => ({
      replace: (path) => navigate(path, { replace: true }),
      push: (path) => navigate(path),
    }),
    [navigate]
  );

  if (!appBridgeConfig) {
    return <div>Redirecting to Shopify...</div>;
  }

  return (
    <Provider config={appBridgeConfig} router={{ history }}>
      {children}
    </Provider>
  );
}