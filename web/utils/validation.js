/**
 * Validation utilities for timer input
 */

export const validateTimerInput = (data) => {
  const errors = [];

  // Validate timer name
  if (!data.name || data.name.trim().length === 0) {
    errors.push("Timer name is required");
  } else if (data.name.length > 100) {
    errors.push("Timer name must be less than 100 characters");
  }

  // Validate timer type
  if (!data.type || !["fixed", "evergreen"].includes(data.type)) {
    errors.push("Timer type must be either 'fixed' or 'evergreen'");
  }

  // Validate settings based on type
  if (data.type === "fixed") {
    if (!data.settings?.startDate) {
      errors.push("Start date is required for fixed timers");
    }
    if (!data.settings?.endDate) {
      errors.push("End date is required for fixed timers");
    }
    if (data.settings?.startDate && data.settings?.endDate) {
      const start = new Date(data.settings.startDate);
      const end = new Date(data.settings.endDate);

      if (isNaN(start.getTime())) {
        errors.push("Invalid start date format");
      }
      if (isNaN(end.getTime())) {
        errors.push("Invalid end date format");
      }
      if (start >= end) {
        errors.push("End date must be after start date");
      }
    }
  }

  if (data.type === "evergreen") {
    if (!data.settings?.duration) {
      errors.push("Duration is required for evergreen timers");
    } else if (data.settings.duration < 60) {
      errors.push("Duration must be at least 60 seconds");
    } else if (data.settings.duration > 604800) {
      errors.push("Duration cannot exceed 7 days (604800 seconds)");
    }
  }

  // Validate targeting
  if (data.targeting) {
    if (!["all", "products", "collections"].includes(data.targeting.scope)) {
      errors.push("Invalid targeting scope");
    }

    if (data.targeting.scope !== "all" && (!data.targeting.resourceIds || data.targeting.resourceIds.length === 0)) {
      errors.push(`Resource IDs are required when targeting ${data.targeting.scope}`);
    }
  }

  // Validate appearance settings
  if (data.appearance) {
    // Validate colors
    const colorRegex = /^#[0-9A-F]{6}$/i;

    if (data.appearance.backgroundColor && !colorRegex.test(data.appearance.backgroundColor)) {
      errors.push("Invalid background color format. Use hex format like #FF0000");
    }

    if (data.appearance.textColor && !colorRegex.test(data.appearance.textColor)) {
      errors.push("Invalid text color format. Use hex format like #FFFFFF");
    }

    if (data.appearance.urgencyColor && !colorRegex.test(data.appearance.urgencyColor)) {
      errors.push("Invalid urgency color format. Use hex format like #FF0000");
    }

    // Validate position
    if (data.appearance.position && !["top", "bottom", "inline"].includes(data.appearance.position)) {
      errors.push("Invalid position. Must be 'top', 'bottom', or 'inline'");
    }

    // Validate font size
    if (data.appearance.fontSize && !["small", "medium", "large"].includes(data.appearance.fontSize)) {
      errors.push("Invalid font size. Must be 'small', 'medium', or 'large'");
    }

    // Validate urgency threshold
    if (data.appearance.urgencyThreshold !== undefined) {
      if (typeof data.appearance.urgencyThreshold !== "number" || data.appearance.urgencyThreshold < 0) {
        errors.push("Urgency threshold must be a positive number");
      }
    }
  }

  return {
    valid: errors.length === 0,
    error: errors.length > 0 ? errors.join(", ") : null
  };
};

/**
 * Sanitize user input to prevent XSS
 */
export const sanitizeInput = (str) => {
  if (typeof str !== "string") return str;

  return str
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
};

/**
 * Validate Shopify resource ID format
 */
export const validateShopifyResourceId = (id) => {
  // Shopify IDs are typically in the format: gid://shopify/Product/1234567890
  const gidRegex = /^gid:\/\/shopify\/(Product|Collection)\/\d+$/;
  const numericRegex = /^\d+$/;

  return gidRegex.test(id) || numericRegex.test(id);
};

/**
 * Validate shop domain format
 */
export const validateShopDomain = (domain) => {
  const regex = /^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/;
  return regex.test(domain);
};