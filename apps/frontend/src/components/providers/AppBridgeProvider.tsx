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

    const apiKey = process.env.SHOPIFY_API_KEY || window.SHOPIFY_API_KEY || "28324bb418aba52a1d93dfa1a43c5ab3";

    // For development, if shop is missing, redirect to auth
    if (!shop && !host) {
      const defaultShop = "helixo-timer.myshopify.com";
      window.location.href = `https://40a9-2401-4900-8fdf-504b-582f-9073-c568-713f.ngrok-free.app/api/auth?shop=${defaultShop}`;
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