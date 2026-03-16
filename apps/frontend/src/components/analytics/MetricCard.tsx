import { LegacyCard, Text, BlockStack, SkeletonBodyText, SkeletonDisplayText } from "@shopify/polaris";

export default function MetricCard({ label, value, loading }) {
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
            <Text variant="bodyMd" tone="subdued">
              {label}
            </Text>
            <Text variant="heading2xl">{value}</Text>
          </BlockStack>
        )}
      </LegacyCard.Section>
    </LegacyCard>
  );
}
