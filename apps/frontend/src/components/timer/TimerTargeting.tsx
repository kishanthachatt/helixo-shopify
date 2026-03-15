import { useState } from "react";
import { FormLayout, Select, Button } from "@shopify/polaris";
import { ResourcePicker } from "@shopify/app-bridge-react";

export default function TimerTargeting({ formData, onTargetingChange }) {
  const [resourcePickerOpen, setResourcePickerOpen] = useState(false);

  return (
    <>
      <FormLayout>
        <Select
          label="Apply to"
          options={[
            { label: "All products", value: "all" },
            { label: "Specific products", value: "products" },
            { label: "Specific collections", value: "collections" },
          ]}
          value={formData.targeting.scope}
          onChange={(value) => onTargetingChange("targeting", "scope", value)}
        />

        {formData.targeting.scope !== "all" && (
          <Button onClick={() => setResourcePickerOpen(true)}>
            Select {formData.targeting.scope}
            {formData.targeting.resourceIds.length > 0 &&
              ` (${formData.targeting.resourceIds.length} selected)`}
          </Button>
        )}
      </FormLayout>

      {resourcePickerOpen && formData.targeting.scope !== "all" && (
        <ResourcePicker
          resourceType={formData.targeting.scope === "products" ? "Product" : "Collection"}
          open={resourcePickerOpen}
          onCancel={() => setResourcePickerOpen(false)}
          onSelection={(resources) => {
            const ids = resources.selection.map((resource) => resource.id);
            onTargetingChange("targeting", "resourceIds", ids);
            setResourcePickerOpen(false);
          }}
          initialSelectionIds={formData.targeting.resourceIds}
        />
      )}
    </>
  );
}