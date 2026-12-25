"use client";

import { useState } from "react";
import { Check, Eye, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AlertBanner } from "@/components/ui/AlertBanner";
import type { ThemeSettings } from "@/modules/appearance/schemas";

export function VisualBuilderClient({
  initialDraft,
}: {
  initialDraft: ThemeSettings;
}) {
  const [theme, setTheme] = useState<ThemeSettings>(initialDraft);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSaveDraft() {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/appearance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(theme),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.issues?.[0]?.message ?? data?.error ?? "Erro ao salvar rascunho.");
        return;
      }
      setMessage("Rascunho visual salvo com segurança.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    setPublishing(true);
    setMessage(null);
    setError(null);
    try {
      await fetch("/api/admin/appearance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(theme),
      });
      const res = await fetch("/api/admin/appearance", { method: "POST" });
      if (!res.ok) {
        setError("Não foi possível publicar as alterações.");
        return;
      }
      setMessage("Tema visual publicado na plataforma!");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
            Construtor Visual Administrativo
          </h1>
          <p className="text-sm text-[#777386]">
            Personalize cores, fontes, textos e bordas com pré-visualização em
            tempo real e publicação controlada.
          </p>
        </div>

        <div className="flex gap-2.5">
          <Button
            variant="outline"
            isLoading={saving}
            onClick={handleSaveDraft}
            leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            Salvar Rascunho
          </Button>
          <Button
            isLoading={publishing}
            onClick={handlePublish}
            leftIcon={<Check className="h-4 w-4" aria-hidden="true" />}
          >
            Publicar Tema
          </Button>
        </div>
      </div>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}
      {message && <AlertBanner variant="success">{message}</AlertBanner>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Controles do Construtor */}
        <Card className="space-y-4 p-6">
          <h2 className="font-semibold text-[#171421]">Tokens & Textos</h2>

          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1 text-xs font-medium">
              <span>Cor Principal</span>
              <input
                type="color"
                value={theme.primaryColor}
                onChange={(e) =>
                  setTheme((t) => ({ ...t, primaryColor: e.target.value }))
                }
                className="block h-10 w-full cursor-pointer rounded-lg border border-[#EAE7F1]"
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Cor Escura</span>
              <input
                type="color"
                value={theme.primaryDarkColor}
                onChange={(e) =>
                  setTheme((t) => ({ ...t, primaryDarkColor: e.target.value }))
                }
                className="block h-10 w-full cursor-pointer rounded-lg border border-[#EAE7F1]"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium">Fonte Principal</label>
            <select
              value={theme.fontFamily}
              onChange={(e) =>
                setTheme((t) => ({
                  ...t,
                  fontFamily: e.target.value as "Inter" | "Poppins",
                }))
              }
              className="min-h-10 w-full rounded-xl border border-[#EAE7F1] px-3 text-sm"
            >
              <option value="Poppins">Poppins</option>
              <option value="Inter">Inter</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium">
              Título Hero da Homepage
            </label>
            <input
              value={theme.heroTitle}
              onChange={(e) =>
                setTheme((t) => ({ ...t, heroTitle: e.target.value }))
              }
              className="min-h-10 w-full rounded-xl border border-[#EAE7F1] px-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium">Subtítulo Hero</label>
            <textarea
              rows={3}
              value={theme.heroSubtitle}
              onChange={(e) =>
                setTheme((t) => ({ ...t, heroSubtitle: e.target.value }))
              }
              className="w-full rounded-xl border border-[#EAE7F1] p-3 text-sm"
            />
          </div>
        </Card>

        {/* Pré-visualização em Tempo Real */}
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#777386]">
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Pré-visualização em Tempo Real</span>
          </div>

          <div
            className="space-y-4 border border-[#EAE7F1] p-6"
            style={{
              backgroundColor: theme.secondaryBackgroundColor,
              color: theme.textColor,
              borderRadius: theme.cardBorderRadius,
              fontFamily: theme.fontFamily,
            }}
          >
            <span
              className="inline-block px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: theme.lightSurfaceColor,
                color: theme.primaryDarkColor,
                borderRadius: "9999px",
              }}
            >
              LivesFans • Exclusivo 18+
            </span>
            <h3 className="text-xl font-bold leading-snug">{theme.heroTitle}</h3>
            <p className="text-sm opacity-75">{theme.heroSubtitle}</p>
            <button
              type="button"
              className="px-5 py-2.5 text-sm font-semibold text-white"
              style={{
                backgroundColor: theme.primaryColor,
                borderRadius: theme.buttonBorderRadius,
              }}
            >
              Explorar Catálogo
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
