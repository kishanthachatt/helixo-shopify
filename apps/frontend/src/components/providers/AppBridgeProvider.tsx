import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Provider } from "@shopify/app-bridge-react";

export function AppBridgeProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [appBridgeConfig] = useState(() => {
    const host =
      new URLSearchParams(location.search).get("host") ||
      window.__SHOPIFY_DEV_HOST;

    const apiKey = process.env.SHOPIFY_API_KEY || window.SHOPIFY_API_KEY;

    if (!host || !apiKey) {
      console.warn("Missing host or API key for App Bridge initialization");
    }

    return {
      apiKey,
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

  return (
    <Provider config={appBridgeConfig} router={{ history }}>
      {children}
    </Provider>
  );
}