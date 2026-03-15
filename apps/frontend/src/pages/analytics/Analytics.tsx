import {
  Page,
  Layout,
  Text,
  BlockStack,
  InlineGrid,
  Banner,
} from "@shopify/polaris";
import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "../../api/analytics/analytics.api";
import { timerApi } from "../../api/timer/timer.api";
import MetricCard from "../../components/analytics/MetricCard";
import TopPerformersTable from "../../components/analytics/TopPerformersTable";
import TimerDeepDive from "../../components/analytics/TimerDeepDive";

export default function Analytics() {
  // Fetch all timers for the dropdown
  const { data: timersData } = useQuery({
    queryKey: ["timers"],
    queryFn: timerApi.getAll,
  });

  // Fetch analytics overview
  const { data: overviewData, isLoading: loadingOverview, error } = useQuery({
    queryKey: ["analytics-overview"],
    queryFn: analyticsApi.getOverview,
  });

  // Fetch top performers
  const { data: topPerformers, isLoading: loadingTopPerformers } = useQuery({
    queryKey: ["top-performers"],
    queryFn: () => analyticsApi.getTopPerformers(5),
  });

  const timers = timersData?.data || [];
  const overview = overviewData?.data || {};
  const topTimers = topPerformers?.data || [];

  return (
    <Page title="Analytics">
      <Layout>
        {error && (
          <Layout.Section>
            <Banner tone="critical" title="Error loading analytics">
              {error.message || "Failed to load analytics data"}
            </Banner>
          </Layout.Section>
        )}

        <Layout.Section>
          <BlockStack gap="400">
            <Text variant="headingLg" as="h2">
              Overall Performance
            </Text>

            <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
              <MetricCard
                label="Total Impressions"
                value={overview.totalImpressions?.toLocaleString() || "0"}
                loading={loadingOverview}
              />
              <MetricCard
                label="Active Timers"
                value={overview.activeTimers || 0}
                loading={loadingOverview}
              />
              <MetricCard
                label="Total Timers"
                value={overview.totalTimers || 0}
                loading={loadingOverview}
              />
              <MetricCard
                label="Avg. Impressions/Timer"
                value={
                  overview.totalTimers > 0
                    ? Math.round(overview.totalImpressions / overview.totalTimers).toLocaleString()
                    : "0"
                }
                loading={loadingOverview}
              />
            </InlineGrid>
          </BlockStack>
        </Layout.Section>

        <Layout.Section>
          <TopPerformersTable topTimers={topTimers} loading={loadingTopPerformers} />
        </Layout.Section>

        <Layout.Section>
          <TimerDeepDive timers={timers} />
        </Layout.Section>
      </Layout>
    </Page>
  );
}