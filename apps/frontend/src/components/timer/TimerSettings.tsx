import { useState } from "react";
import {
  FormLayout,
  InlineGrid,
  Text,
  Popover,
  Button,
  DatePicker,
  RangeSlider,
  Checkbox,
  Banner,
} from "@shopify/polaris";
import { CalendarIcon } from "@shopify/polaris-icons";

export default function TimerSettings({ formData, errors, onSettingChange }) {
  const [datePickerActive, setDatePickerActive] = useState({
    start: false,
    end: false,
  });

  const formatDate = (date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  if (formData.type === "fixed") {
    return (
      <FormLayout>
        <InlineGrid columns={2} gap="400">
          <div>
            <Text variant="bodyMd" as="p">Start Date</Text>
            <Popover
              active={datePickerActive.start}
              activator={
                <Button
                  onClick={() => setDatePickerActive({ ...datePickerActive, start: true })}
                  icon={CalendarIcon}
                >
                  {formatDate(formData.settings.startDate)}
                </Button>
              }
              onClose={() => setDatePickerActive({ ...datePickerActive, start: false })}
            >
              <DatePicker
                month={formData.settings.startDate.getMonth()}
                year={formData.settings.startDate.getFullYear()}
                onChange={(date) => {
                  onSettingChange("settings", "startDate", date.start);
                  setDatePickerActive({ ...datePickerActive, start: false });
                }}
                selected={formData.settings.startDate}
              />
            </Popover>
          </div>

          <div>
            <Text variant="bodyMd" as="p">End Date</Text>
            <Popover
              active={datePickerActive.end}
              activator={
                <Button
                  onClick={() => setDatePickerActive({ ...datePickerActive, end: true })}
                  icon={CalendarIcon}
                >
                  {formatDate(formData.settings.endDate)}
                </Button>
              }
              onClose={() => setDatePickerActive({ ...datePickerActive, end: false })}
            >
              <DatePicker
                month={formData.settings.endDate.getMonth()}
                year={formData.settings.endDate.getFullYear()}
                onChange={(date) => {
                  onSettingChange("settings", "endDate", date.start);
                  setDatePickerActive({ ...datePickerActive, end: false });
                }}
                selected={formData.settings.endDate}
                disableDatesBefore={formData.settings.startDate}
              />
            </Popover>
          </div>
        </InlineGrid>
        {errors.dates && <Banner tone="critical">{errors.dates}</Banner>}
      </FormLayout>
    );
  }

  // Evergreen timer settings
  return (
    <FormLayout>
      <RangeSlider
        label="Timer Duration (seconds)"
        value={formData.settings.duration}
        min={60}
        max={604800}
        output
        onChange={(value) => onSettingChange("settings", "duration", value)}
      />
      <Text variant="bodyMd" as="p">
        {Math.floor(formData.settings.duration / 3600)}h{" "}
        {Math.floor((formData.settings.duration % 3600) / 60)}m
      </Text>
      <Checkbox
        label="Reset timer when it expires"
        checked={formData.settings.resetOnExpiry}
        onChange={(value) => onSettingChange("settings", "resetOnExpiry", value)}
      />
    </FormLayout>
  );
}