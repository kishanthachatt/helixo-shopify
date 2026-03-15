import { FormLayout, TextField, Select } from "@shopify/polaris";

export default function TimerBasicInfo({ formData, errors, onChange }) {
  return (
    <FormLayout>
      <TextField
        label="Timer Name"
        value={formData.name}
        onChange={(value) => onChange("name", value)}
        error={errors.name}
        autoComplete="off"
        placeholder="e.g., Black Friday Sale Timer"
      />

      <Select
        label="Timer Type"
        options={[
          { label: "Fixed (specific dates)", value: "fixed" },
          { label: "Evergreen (session-based)", value: "evergreen" },
        ]}
        value={formData.type}
        onChange={(value) => onChange("type", value)}
      />
    </FormLayout>
  );
}