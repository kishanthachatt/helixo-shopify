import { useState } from "react";
import {
  LegacyCard,
  Select,
  BlockStack,
  InlineGrid,
  Text,
  Button,
  SkeletonBodyText
} from "@shopify/polaris";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { analyticsApi } from "../../api/analytics/analytics.api";
import { formatDuration } from "../../utils/analytics/formatters";

export default function TimerDeepDive({ timers }) {
  const queryClient = useQueryClient();
  const [selectedTimer, setSelectedTimer] = useState(null);

  const { data: timerAnalytics, isLoading: loadingTimerAnalytics } = useQuery({
    queryKey: ["timer-analytics", selectedTimer],
    queryFn: () => analyticsApi.getTimerAnalytics(selectedTimer),
    enabled: !!selectedTimer,
  });

  const resetMutation = useMutation({
    mutationFn: (id) => analyticsApi.resetAnalytics(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timer-analytics", selectedTimer] });
      queryClient.invalidateQueries({ queryKey: ["analytics-overview"] });
      queryClient.invalidateQueries({ queryKey: ["top-performers"] });
    },
  });

  const timerStats = timerAnalytics?.data || {};

  const timerOptions = [
    { label: "Select a timer", value: "" },
    ...timers.map((timer) => ({
      label: timer.name,
      value: timer._id,
    })),
  ];

  return (
    <LegacyCard title="Timer Deep Dive">
      <LegacyCard.Section>
        <BlockStack gap="400">
          <Select
            label="Select a timer to view detailed analytics"
            options={timerOptions}
            value={selectedTimer || ""}
            onChange={setSelectedTimer}
          />

          {selectedTimer && (
            <>
              {loadingTimerAnalytics ? (
                <SkeletonBodyText lines={4} />
              ) : (
                <InlineGrid columns={{ xs: 1, sm: 2 }} gap="400">
                  <BlockStack gap="200">
                    <Text variant="bodyMd" tone="subdued">
                      Total Impressions
                    </Text>
                    <Text variant="headingXl">
                      {timerStats.impressions?.toLocaleString() || "0"}
                    </Text>
                  </BlockStack>

                  <BlockStack gap="200">
                    <Text variant="bodyMd" tone="subdued">
                      Runtime
                    </Text>
                    <Text variant="headingXl">
                      {formatDuration(timerStats.runtime || 0)}
                    </Text>
                  </BlockStack>

                  <BlockStack gap="200">
                    <Text variant="bodyMd" tone="subdued">
                      Avg. Impressions/Day
                    </Text>
                    <Text variant="headingXl">
                      {timerStats.averageImpressionsPerDay || 0}
                    </Text>
                  </BlockStack>

                  <BlockStack gap="200">
                    <Text variant="bodyMd" tone="subdued">
                      Last Updated
                    </Text>
                    <Text variant="headingXl">
                      {timerStats.lastUpdated
                        ? new Date(timerStats.lastUpdated).toLocaleDateString()
                        : "Never"}
                    </Text>
                  </BlockStack>
                </InlineGrid>
              )}

              <Button
                destructive
                onClick={() => resetMutation.mutate(selectedTimer)}
                loading={resetMutation.isPending}
              >
                Reset Analytics for This Timer
              </Button>
            </>
          )}
        </BlockStack>
      </LegacyCard.Section>
    </LegacyCard>
  );
}
