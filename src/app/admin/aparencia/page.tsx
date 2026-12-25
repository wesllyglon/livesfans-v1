import { getAppearanceState } from "@/modules/appearance/service";
import { VisualBuilderClient } from "@/components/admin/VisualBuilderClient";

export default async function AdminAparenciaPage() {
  const state = await getAppearanceState();
  return <VisualBuilderClient initialDraft={state.draft} />;
}
