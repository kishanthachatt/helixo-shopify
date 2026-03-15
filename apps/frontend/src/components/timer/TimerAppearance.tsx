import { FormLayout, Select, TextField, BlockStack, Checkbox } from "@shopify/polaris";

export default function TimerAppearance({ formData, onAppearanceChange, onTextChange }) {
  return (
    <FormLayout>
      <Select
        label="Position"
        options={[
          { label: "Top of page", value: "top" },
          { label: "Bottom of page", value: "bottom" },
          { label: "Inline with content", value: "inline" },
        ]}
        value={formData.appearance.position}
        onChange={(value) => onAppearanceChange("appearance", "position", value)}
      />

      <Select
        label="Font Size"
        options={[
          { label: "Small", value: "small" },
          { label: "Medium", value: "medium" },
          { label: "Large", value: "large" },
        ]}
        value={formData.appearance.fontSize}
        onChange={(value) => onAppearanceChange("appearance", "fontSize", value)}
      />

      <TextField
        label="Text before countdown"
        value={formData.appearance.text.prefix}
        onChange={(value) => onTextChange("appearance", "prefix", value)}
      />

      <TextField
        label="Text after countdown"
        value={formData.appearance.text.suffix}
        onChange={(value) => onTextChange("appearance", "suffix", value)}
      />

      <TextField
        label="Expired message"
        value={formData.appearance.text.expiredMessage}
        onChange={(value) => onTextChange("appearance", "expiredMessage", value)}
      />

      <BlockStack gap="200">
        <Checkbox
          label="Show days"
          checked={formData.appearance.showDays}
          onChange={(value) => onAppearanceChange("appearance", "showDays", value)}
        />
        <Checkbox
          label="Show hours"
          checked={formData.appearance.showHours}
          onChange={(value) => onAppearanceChange("appearance", "showHours", value)}
        />
        <Checkbox
          label="Show minutes"
          checked={formData.appearance.showMinutes}
          onChange={(value) => onAppearanceChange("appearance", "showMinutes", value)}
        />
        <Checkbox
          label="Show seconds"
          checked={formData.appearance.showSeconds}
          onChange={(value) => onAppearanceChange("appearance", "showSeconds", value)}
        />
      </BlockStack>
    </FormLayout>
  );
}