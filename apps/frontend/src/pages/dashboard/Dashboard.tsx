import { useEffect, useState } from "react";
import {
  Page,
  Layout,
  LegacyCard,
  Text,
  BlockStack,
  InlineGrid,
  Box,
  Banner,
  SkeletonBodyText,
  SkeletonDisplayText,
} from "@shopify/polaris";
import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "../../api/analytics/analytics.api";

function StatCard({ title, value, loading }) {
  return (
    <LegacyCard>
      <LegacyCard.Section>
        {loading ? (
          <>
            <SkeletonDisplayText size="small" />
            <SkeletonBodyText lines={1} />
          </>
        ) : (
          <BlockStack gap="200">
            <Text variant="headingMd" as="h3">
              {title}
            </Text>
            <Text variant="heading2xl" as="p">
              {value}
            </Text>
          </BlockStack>
        )}
      </LegacyCard.Section>
    </LegacyCard>
  );
}

export default function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["analytics-overview"],
    queryFn: analyticsApi.getOverview,
  });

  const stats = data?.data || {};

  return (
    <Page title="Dashboard">
      <Layout>
        {error && (
          <Layout.Section>
            <Banner tone="critical" title="Error loading dashboard">
              {error.message || "Failed to load dashboard data"}
            </Banner>
          </Layout.Section>
        )}

        <Layout.Section>
          <BlockStack gap="400">
            <Text variant="headingLg" as="h2">
              Overview
            </Text>

            <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
              <StatCard
                title="Total Timers"
                value={stats.totalTimers || 0}
                loading={isLoading}
              />
              <StatCard
                title="Active Timers"
                value={stats.activeTimers || 0}
                loading={isLoading}
              />
              <StatCard
                title="Total Impressions"
                value={stats.totalImpressions?.toLocaleString() || "0"}
                loading={isLoading}
              />
              <StatCard
                title="Fixed Timers"
                value={stats.timersByType?.fixed || 0}
                loading={isLoading}
              />
            </InlineGrid>
          </BlockStack>
        </Layout.Section>

        <Layout.Section>
          <LegacyCard>
            <LegacyCard.Section>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h3">
                  Timer Status Distribution
                </Text>
                {isLoading ? (
                  <SkeletonBodyText lines={4} />
                ) : (
                  <BlockStack gap="200">
                    <Box>
                      <Text as="span" tone="success">
                        Active: {stats.timersByStatus?.active || 0}
                      </Text>
                    </Box>
                    <Box>
                      <Text as="span">
                        Scheduled: {stats.timersByStatus?.scheduled || 0}
                      </Text>
                    </Box>
                    <Box>
                      <Text as="span">
                        Expired: {stats.timersByStatus?.expired || 0}
                      </Text>
                    </Box>
                    <Box>
                      <Text as="span">
                        Paused: {stats.timersByStatus?.paused || 0}
                      </Text>
                    </Box>
                  </BlockStack>
                )}
              </BlockStack>
            </LegacyCard.Section>
          </LegacyCard>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
