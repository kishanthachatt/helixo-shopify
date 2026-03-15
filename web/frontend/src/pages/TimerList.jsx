import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Page,
  Layout,
  LegacyCard,
  DataTable,
  Badge,
  Button,
  ButtonGroup,
  Banner,
  EmptyState,
  Modal,
  TextContainer,
  Text,
} from "@shopify/polaris";
import { PlusIcon } from "@shopify/polaris-icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { timerApi } from "../api/timers";
import { format } from "date-fns";

export default function TimerList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  const { data, isLoading, error } = useQuery({
    queryKey: ["timers"],
    queryFn: timerApi.getAll,
  });

  const toggleMutation = useMutation({
    mutationFn: timerApi.toggle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: timerApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
      setDeleteModal({ open: false, id: null });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: timerApi.duplicate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
    },
  });

  const handleToggle = useCallback((id) => {
    toggleMutation.mutate(id);
  }, [toggleMutation]);

  const handleDelete = useCallback(() => {
    if (deleteModal.id) {
      deleteMutation.mutate(deleteModal.id);
    }
  }, [deleteModal.id, deleteMutation]);

  const handleDuplicate = useCallback((id) => {
    duplicateMutation.mutate(id);
  }, [duplicateMutation]);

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

  const timers = data?.data || [];

  const rows = timers.map((timer) => [
    timer.name,
    timer.type === "fixed" ? "Fixed" : "Evergreen",
    getStatusBadge(timer.status),
    getTargetingText(timer),
    formatTimerDuration(timer),
    timer.analytics?.impressions?.toLocaleString() || "0",
    <ButtonGroup key={timer._id}>
      <Button
        onClick={() => navigate(`/timers/${timer._id}/edit`)}
        size="slim"
      >
        Edit
      </Button>
      <Button
        onClick={() => handleToggle(timer._id)}
        size="slim"
        disabled={timer.status === "expired"}
      >
        {timer.status === "active" ? "Pause" : "Resume"}
      </Button>
      <Button
        onClick={() => handleDuplicate(timer._id)}
        size="slim"
      >
        Duplicate
      </Button>
      <Button
        onClick={() => setDeleteModal({ open: true, id: timer._id, name: timer.name })}
        size="slim"
        tone="critical"
      >
        Delete
      </Button>
    </ButtonGroup>,
  ]);

  return (
    <Page
      title="Timers"
      primaryAction={{
        content: "Create Timer",
        icon: PlusIcon,
        onAction: () => navigate("/timers/new"),
      }}
    >
      <Layout>
        {error && (
          <Layout.Section>
            <Banner tone="critical" title="Error loading timers">
              {error.message || "Failed to load timers"}
            </Banner>
          </Layout.Section>
        )}

        <Layout.Section>
          {isLoading ? (
            <LegacyCard>
              <LegacyCard.Section>
                <Text>Loading timers...</Text>
              </LegacyCard.Section>
            </LegacyCard>
          ) : timers.length === 0 ? (
            <LegacyCard>
              <EmptyState
                heading="Create your first countdown timer"
                action={{
                  content: "Create Timer",
                  onAction: () => navigate("/timers/new"),
                }}
                image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
              >
                <p>
                  Add countdown timers to create urgency and boost conversions
                </p>
              </EmptyState>
            </LegacyCard>
          ) : (
            <LegacyCard>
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
            </LegacyCard>
          )}
        </Layout.Section>
      </Layout>

      <Modal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        title="Delete timer"
        primaryAction={{
          content: "Delete",
          destructive: true,
          onAction: handleDelete,
          loading: deleteMutation.isPending,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setDeleteModal({ open: false, id: null }),
          },
        ]}
      >
        <Modal.Section>
          <TextContainer>
            <Text>
              Are you sure you want to delete "{deleteModal.name}"? This action cannot be undone.
            </Text>
          </TextContainer>
        </Modal.Section>
      </Modal>
    </Page>
  );
}