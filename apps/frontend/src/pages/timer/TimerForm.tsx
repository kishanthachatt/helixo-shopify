import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Modal,
  TextField,
  Select,
  Button,
  InlineGrid,
  Box,
  BlockStack,
  Checkbox,
  Text,
  Badge,
} from "@shopify/polaris";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { timerApi } from "../../api/timer/timer.api";
import { ResourcePicker, useAppBridge } from "@shopify/app-bridge-react";
import { useForm, Controller } from "react-hook-form";

interface TimerFormData {
  name: string;
  promotionDescription: string;
  settings: {
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
  };
  appearance: {
    backgroundColor: string;
    fontSize: string;
    position: string;
  };
  urgencyNotification: string;
  status: string;
  targeting: {
    scope: string;
    productIds: string[];
  };
}

export default function TimerForm({ open, onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const app = useAppBridge();

  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const [showResourcePicker, setShowResourcePicker] = useState(false);
  const [isAppBridgeReady, setIsAppBridgeReady] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TimerFormData>({
    defaultValues: {
      name: "",
      promotionDescription: "",
      settings: {
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
      },
      appearance: {
        backgroundColor: "#00ff00",
        fontSize: "medium",
        position: "top",
      },
      urgencyNotification: "pulse",
      status: "active",
      targeting: {
        scope: "all",
        productIds: [],
      },
    },
  });

  const watchTargetingScope = watch("targeting.scope");

  useEffect(() => {
    if (app) {
      console.log("App Bridge initialized:", app);
      setIsAppBridgeReady(true);
    }
  }, [app]);

  const saveMutation = useMutation({
    mutationFn: timerApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
      onClose();
      navigate("/timers");
    },
    onError: (error) => {
      console.error("Failed to save timer:", error);
      alert("Failed to save timer. Please try again.");
    },
  });

  const onSubmit = (data: TimerFormData) => {
    
    const startDateTime = data.settings.startDate && data.settings.startTime
      ? `${data.settings.startDate}T${data.settings.startTime}:00Z`
      : new Date().toISOString();

    const endDateTime = data.settings.endDate && data.settings.endTime
      ? `${data.settings.endDate}T${data.settings.endTime}:00Z`
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const submitData = {
      ...data,
      settings: {
        startDate: startDateTime,
        endDate: endDateTime,
      },
    };

    console.log("Submitting timer data:", submitData);
    saveMutation.mutate(submitData);
  };

  const handleSelectAllToggle = useCallback(
    (checked: boolean) => {
      setValue("targeting.scope", checked ? "all" : "products");
      if (checked) {
        setValue("targeting.productIds", []);
        setSelectedProducts([]);
      }
    },
    [setValue]
  );

  const handleResourcePickerSelection = useCallback(
    (payload: any) => {
      console.log("ResourcePicker raw payload:", payload);

      const products = payload.selection || [];
      console.log("Products extracted:", products);

      if (products.length > 0) {
        
        const productIds = products.map((product: any) => {
          
          return product.id;
        });

        console.log("Product IDs:", productIds);
        console.log("Product details:", products);

        setValue("targeting.scope", "products");
        setValue("targeting.productIds", productIds);

        setSelectedProducts(products);
      }

      setShowResourcePicker(false);
    },
    [setValue]
  );

  const handleOpenResourcePicker = useCallback(() => {
    if (!isAppBridgeReady) {
      console.warn("App Bridge not ready yet");
      return;
    }
    console.log("Opening ResourcePicker");
    setShowResourcePicker(true);
  }, [isAppBridgeReady]);

  const timerSizeOptions = [
    { label: "Small", value: "small" },
    { label: "Medium", value: "medium" },
    { label: "Large", value: "large" },
  ];

  const timerPositionOptions = [
    { label: "Top", value: "top" },
    { label: "Bottom", value: "bottom" },
  ];

  const urgencyOptions = [
    { label: "Color pulse", value: "pulse" },
    { label: "Flash", value: "flash" },
    { label: "Shake", value: "shake" },
    { label: "None", value: "none" },
  ];

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Create New Timer"
        primaryAction={{
          content: "Create timer",
          onAction: handleSubmit(onSubmit),
          loading: saveMutation.isPending,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: onClose,
          },
        ]}
      >
        <Modal.Section>
          <form onSubmit={handleSubmit(onSubmit)}>
            <BlockStack gap="4">
              <Controller
                name="name"
                control={control}
                rules={{ required: "Timer name is required" }}
                render={({ field }) => (
                  <TextField
                    label="Timer name"
                    {...field}
                    placeholder="Enter timer name"
                    autoComplete="off"
                    requiredIndicator
                    error={errors.name?.message}
                  />
                )}
              />

              <InlineGrid columns={2} gap="4">
                <Controller
                  name="settings.startDate"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      label="Start date"
                      type="date"
                      {...field}
                      placeholder="mm/dd/yyyy"
                    />
                  )}
                />
                <Controller
                  name="settings.startTime"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      label="Start time"
                      type="time"
                      {...field}
                      placeholder="--:-- --"
                    />
                  )}
                />
              </InlineGrid>

              <InlineGrid columns={2} gap="4">
                <Controller
                  name="settings.endDate"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      label="End date"
                      type="date"
                      {...field}
                      placeholder="mm/dd/yyyy"
                    />
                  )}
                />
                <Controller
                  name="settings.endTime"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      label="End time"
                      type="time"
                      {...field}
                      placeholder="--:-- --"
                    />
                  )}
                />
              </InlineGrid>

              <Controller
                name="promotionDescription"
                control={control}
                render={({ field }) => (
                  <TextField
                    label="Promotion description"
                    {...field}
                    placeholder="Enter promotion details"
                    multiline={4}
                    autoComplete="off"
                  />
                )}
              />

              <Box>
                <BlockStack gap="3">
                  <Text as="p" variant="bodyMd" fontWeight="semibold">
                    Product Selection
                  </Text>
                  <Checkbox
                    label="Apply to all products"
                    checked={watchTargetingScope === "all"}
                    onChange={handleSelectAllToggle}
                  />
                  {watchTargetingScope === "products" && (
                    <BlockStack gap="2">
                      <Button
                        type="button"
                        onClick={handleOpenResourcePicker}
                        disabled={!isAppBridgeReady}
                      >
                        {selectedProducts.length > 0
                          ? `Select products (${selectedProducts.length} selected)`
                          : "Select products"}
                      </Button>

                      {!isAppBridgeReady && (
                        <Text as="p" variant="bodySm" tone="subdued">
                          Initializing product selector...
                        </Text>
                      )}

                      {selectedProducts.length > 0 && (
                        <Box padding="2" background="bg-surface-secondary" borderRadius="2">
                          <BlockStack gap="2">
                            <Text as="p" variant="bodySm" fontWeight="semibold">
                              Selected Products:
                            </Text>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                              {selectedProducts.slice(0, 5).map((product) => (
                                <Badge key={product.id} tone="info">
                                  {product.title || product.displayName || product.handle || "Product"}
                                </Badge>
                              ))}
                              {selectedProducts.length > 5 && (
                                <Badge tone="info">
                                  +{selectedProducts.length - 5} more
                                </Badge>
                              )}
                            </div>
                            {}
                            <details style={{ marginTop: '8px' }}>
                              <summary style={{ cursor: 'pointer', fontSize: '12px', color: '#666' }}>
                                Debug: View product structure
                              </summary>
                              <pre style={{ fontSize: '10px', overflow: 'auto', maxHeight: '100px' }}>
                                {JSON.stringify(selectedProducts[0], null, 2)}
                              </pre>
                            </details>
                          </BlockStack>
                        </Box>
                      )}
                    </BlockStack>
                  )}
                </BlockStack>
              </Box>

              <Box>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: 500,
                  }}
                >
                  Timer color
                </label>
                <Controller
                  name="appearance.backgroundColor"
                  control={control}
                  render={({ field }) => (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <input
                        type="color"
                        {...field}
                        style={{
                          width: "200px",
                          height: "120px",
                          border: "1px solid #e0e0e0",
                          borderRadius: "8px",
                          cursor: "pointer",
                        }}
                      />
                      <div
                        style={{
                          width: "24px",
                          height: "120px",
                          background: `linear-gradient(to bottom,
                            red 0%,
                            orange 16.66%,
                            yellow 33.33%,
                            green 50%,
                            blue 66.66%,
                            indigo 83.33%,
                            violet 100%)`,
                          borderRadius: "4px",
                          border: "1px solid #e0e0e0",
                        }}
                      />
                    </div>
                  )}
                />
              </Box>

              <InlineGrid columns={2} gap="4">
                <Controller
                  name="appearance.fontSize"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Timer size"
                      options={timerSizeOptions}
                      {...field}
                    />
                  )}
                />
                <Controller
                  name="appearance.position"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Timer position"
                      options={timerPositionOptions}
                      {...field}
                    />
                  )}
                />
              </InlineGrid>

              <Controller
                name="urgencyNotification"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Urgency notification"
                    options={urgencyOptions}
                    {...field}
                  />
                )}
              />
            </BlockStack>
          </form>
        </Modal.Section>
      </Modal>

      {showResourcePicker && (
        <ResourcePicker
          resourceType="Product"
          open={showResourcePicker}
          onCancel={() => {
            console.log("ResourcePicker cancelled");
            setShowResourcePicker(false);
          }}
          onSelection={handleResourcePickerSelection}
          selectMultiple={true}
          showVariants={false}
        />
      )}
    </>
  );
}
