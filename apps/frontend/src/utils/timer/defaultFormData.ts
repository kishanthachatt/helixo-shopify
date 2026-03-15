export const getDefaultFormData = () => ({
  name: "",
  type: "fixed",
  targeting: {
    scope: "all",
    resourceIds: [],
  },
  settings: {
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    duration: 3600, // 1 hour default for evergreen
    resetOnExpiry: true,
  },
  appearance: {
    position: "top",
    backgroundColor: "#ff6b6b",
    textColor: "#ffffff",
    fontSize: "medium",
    text: {
      prefix: "Hurry! Offer ends in",
      suffix: "",
      expiredMessage: "Offer has expired",
    },
    urgencyThreshold: 3600,
    urgencyColor: "#ff0000",
    showDays: true,
    showHours: true,
    showMinutes: true,
    showSeconds: true,
  },
});

export const validateTimerForm = (formData) => {
  const errors = {};

  // Basic validation
  if (!formData.name.trim()) {
    errors.name = "Timer name is required";
  }

  if (formData.type === "fixed") {
    if (formData.settings.startDate >= formData.settings.endDate) {
      errors.dates = "End date must be after start date";
    }
  }

  return errors;
};