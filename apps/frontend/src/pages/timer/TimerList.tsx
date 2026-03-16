import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Page,
  Layout,
  LegacyCard,
  Banner,
  EmptyState,
  Modal,
  TextContainer,
  Text,
} from "@shopify/polaris";
import { PlusIcon } from "@shopify/polaris-icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { timerApi } from "../../api/timer/timer.api";
import TimerTable from "../../components/timer/TimerTable";
import TimerForm from "./TimerForm";

export default function TimerList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null, name: "" });
  const [createModalOpen, setCreateModalOpen] = useState(false);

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
      setDeleteModal({ open: false, id: null, name: "" });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: timerApi.duplicate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
    },
  });

  const handleEdit = useCallback((id) => {
    navigate(`/timers/${id}/edit`);
  }, [navigate]);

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

  const handleDeleteClick = useCallback((id, name) => {
    setDeleteModal({ open: true, id, name });
  }, []);

  const timers = data?.data || [];

  return (
    <Page
      title="Timers"
      primaryAction={{
        content: "Create Timer",
        icon: PlusIcon,
        onAction: () => setCreateModalOpen(true),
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
                  onAction: () => setCreateModalOpen(true),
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
              <TimerTable
                timers={timers}
                onEdit={handleEdit}
                onToggle={handleToggle}
                onDuplicate={handleDuplicate}
                onDelete={handleDeleteClick}
              />
            </LegacyCard>
          )}
        </Layout.Section>
      </Layout>

      <Modal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null, name: "" })}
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
            onAction: () => setDeleteModal({ open: false, id: null, name: "" }),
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

      <TimerForm
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </Page>
  );
}
