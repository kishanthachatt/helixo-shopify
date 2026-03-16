import { useNavigate } from "react-router-dom";
import { Page, Layout, LegacyCard, EmptyState } from "@shopify/polaris";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <Page title="Page Not Found">
      <Layout>
        <Layout.Section>
          <LegacyCard>
            <EmptyState
              heading="Page not found"
              action={{
                content: "Go to Dashboard",
                onAction: () => navigate("/"),
              }}
              image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
            >
              <p>The page you're looking for doesn't exist. Try going back to the dashboard.</p>
            </EmptyState>
          </LegacyCard>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
