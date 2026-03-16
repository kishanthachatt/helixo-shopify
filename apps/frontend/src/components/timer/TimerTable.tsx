import { DataTable, Badge, Button, ButtonGroup } from "@shopify/polaris";
import { format } from "date-fns";

export default function TimerTable({ timers, onEdit, onToggle, onDuplicate, onDelete }) {
  const getStatusBadge = (status) => {
    const toneMap = {
      active: "success",
      scheduled: "info",
      expired: "critical",
      paused: "warning",
    };

    return <Badge tone={toneMap[status] || "info"}>{status}</Badge>;
  };

  const getTargetingText = (timer) => {
    if (timer.targeting.scope === "all") return "All products";
    const count = timer.targeting.resourceIds?.length || 0;
    return `${count} ${timer.targeting.scope}`;
  };

  const formatTimerDuration = (timer) => {
    if (timer.type === "evergreen") {
      const hours = Math.floor(timer.settings.duration / 3600);
      const minutes = Math.floor((timer.settings.duration % 3600) / 60);
      return `${hours}h ${minutes}m`;
    }

    if (timer.settings.startDate && timer.settings.endDate) {
      return `${format(new Date(timer.settings.startDate), "MMM dd")} - ${format(
        new Date(timer.settings.endDate),
        "MMM dd"
      )}`;
    }
    return "-";
  };

  const rows = timers.map((timer) => [
    timer.name,
    timer.type === "fixed" ? "Fixed" : "Evergreen",
    getStatusBadge(timer.status),
    getTargetingText(timer),
    formatTimerDuration(timer),
    timer.analytics?.impressions?.toLocaleString() || "0",
    <ButtonGroup key={timer._id}>
      <Button onClick={() => onEdit(timer._id)} size="slim">
        Edit
      </Button>
      <Button
        onClick={() => onToggle(timer._id)}
        size="slim"
        disabled={timer.status === "expired"}
      >
        {timer.status === "active" ? "Pause" : "Resume"}
      </Button>
      <Button onClick={() => onDuplicate(timer._id)} size="slim">
        Duplicate
      </Button>
      <Button
        onClick={() => onDelete(timer._id, timer.name)}
        size="slim"
        tone="critical"
      >
        Delete
      </Button>
    </ButtonGroup>,
  ]);

  return (
    <DataTable
      columnContentTypes={[
        "text",
        "text",
        "text",
        "text",
        "text",
        "numeric",
        "text",
      ]}
      headings={[
        "Name",
        "Type",
        "Status",
        "Targeting",
        "Duration",
        "Impressions",
        "Actions",
      ]}
      rows={rows}
    />
  );
}
