import { LegacyCard, DataTable, Text, Badge, SkeletonBodyText } from "@shopify/polaris";

export default function TopPerformersTable({ topTimers, loading }) {
  const topPerformersRows = topTimers.map((timer) => [
    timer.name,
    timer.type === "fixed" ? "Fixed" : "Evergreen",
    <Badge
      key={timer._id}
      tone={
        timer.status === "active"
          ? "success"
          : timer.status === "paused"
          ? "warning"
          : "info"
      }
    >
      {timer.status}
    </Badge>,
    timer.analytics?.impressions?.toLocaleString() || "0",
    timer.targeting.scope === "all"
      ? "All products"
      : `${timer.targeting.resourceIds?.length || 0} ${timer.targeting.scope}`,
  ]);

  return (
    <LegacyCard title="Top Performing Timers">
      {loading ? (
        <LegacyCard.Section>
          <SkeletonBodyText lines={5} />
        </LegacyCard.Section>
      ) : topTimers.length === 0 ? (
        <LegacyCard.Section>
          <Text>No timer data available yet</Text>
        </LegacyCard.Section>
      ) : (
        <DataTable
          columnContentTypes={["text", "text", "text", "numeric", "text"]}
          headings={["Timer Name", "Type", "Status", "Impressions", "Targeting"]}
          rows={topPerformersRows}
        />
      )}
    </LegacyCard>
  );
}
