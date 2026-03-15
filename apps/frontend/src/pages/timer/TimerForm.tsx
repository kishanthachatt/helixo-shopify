import { useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Page,
  Layout,
  LegacyCard,
  Form,
  Button,
  ButtonGroup,
  Banner,
  Text,
} from "@shopify/polaris";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { timerApi } from "../../api/timer/timer.api";
import { getDefaultFormData, validateTimerForm } from "../../utils/timer/defaultFormData";
import TimerBasicInfo from "../../components/timer/TimerBasicInfo";
import TimerSettings from "../../components/timer/TimerSettings";
import TimerTargeting from "../../components/timer/TimerTargeting";
import TimerAppearance from "../../components/timer/TimerAppearance";

export default function TimerForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [formData, setFormData] = useState(getDefaultFormData());
  const [errors, setErrors] = useState({});

  // Load existing timer data if editing
  const { data: timerData, isLoading: loadingTimer } = useQuery({
    queryKey: ["timer", id],
    queryFn: () => timerApi.getById(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (timerData?.data) {
      const timer = timerData.data;
      setFormData({
        ...timer,
        settings: {
          ...timer.settings,
          startDate: timer.settings.startDate ? new Date(timer.settings.startDate) : new Date(),
          endDate: timer.settings.endDate ? new Date(timer.settings.endDate) : new Date(),
        },
      });
    }
  }, [timerData]);

  const saveMutation = useMutation({
    mutationFn: isEdit ? (data) => timerApi.update(id, data) : timerApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
      navigate("/timers");
    },
    onError: (error) => {
      setErrors({ submit: error.response?.data?.error || "Failed to save timer" });
    },
  });

  const handleSubmit = useCallback(() => {
    const newErrors = validateTimerForm(formData);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    saveMutation.mutate(formData);
  }, [formData, saveMutation]);

  const handleFieldChange = useCallback((field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const handleNestedFieldChange = useCallback((parent, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value,
      },
    }));
  }, []);

  const handleTextFieldChange = useCallback((parent, field, value) => {
    setFormData((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        text: {
          ...prev.appearance.text,
          [field]: value,
        },
      },
    }));
  }, []);

  if (loadingTimer) {
    return (
      <Page title="Loading..." breadcrumbs={[{ content: "Timers", url: "/timers" }]}>
        <Layout>
          <Layout.Section>
            <LegacyCard>
              <LegacyCard.Section>
                <Text>Loading timer...</Text>
              </LegacyCard.Section>
            </LegacyCard>
          </Layout.Section>
        </Layout>
      </Page>
    );
  }

  return (
    <Page
      title={isEdit ? "Edit Timer" : "Create Timer"}
      breadcrumbs={[{ content: "Timers", url: "/timers" }]}
    >
      <Layout>
        {errors.submit && (
          <Layout.Section>
            <Banner tone="critical" title="Error">
              {errors.submit}
            </Banner>
          </Layout.Section>
        )}

        <Form onSubmit={handleSubmit}>
          <Layout>
            <Layout.Section>
              <LegacyCard title="Basic Information">
                <LegacyCard.Section>
                  <TimerBasicInfo
                    formData={formData}
                    errors={errors}
                    onChange={handleFieldChange}
                  />
                </LegacyCard.Section>
              </LegacyCard>

              <LegacyCard title="Timer Settings">
                <LegacyCard.Section>
                  <TimerSettings
                    formData={formData}
                    errors={errors}
                    onSettingChange={handleNestedFieldChange}
                  />
                </LegacyCard.Section>
              </LegacyCard>

              <LegacyCard title="Targeting">
                <LegacyCard.Section>
                  <TimerTargeting
                    formData={formData}
                    onTargetingChange={handleNestedFieldChange}
                  />
                </LegacyCard.Section>
              </LegacyCard>

              <LegacyCard title="Appearance">
                <LegacyCard.Section>
                  <TimerAppearance
                    formData={formData}
                    onAppearanceChange={handleNestedFieldChange}
                    onTextChange={handleTextFieldChange}
                  />
                </LegacyCard.Section>
              </LegacyCard>
            </Layout.Section>

            <Layout.Section>
              <ButtonGroup>
                <Button submit primary loading={saveMutation.isPending}>
                  {isEdit ? "Update Timer" : "Create Timer"}
                </Button>
                <Button onClick={() => navigate("/timers")}>Cancel</Button>
              </ButtonGroup>
            </Layout.Section>
          </Layout>
        </Form>
      </Layout>
    </Page>
  );
}