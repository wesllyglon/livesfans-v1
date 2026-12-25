"use client";

import { useState, type FormEvent } from "react";
import { Copy, Globe, EyeOff, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AlertBanner } from "@/components/ui/AlertBanner";

interface CategoryOption {
  id: string;
  name: string;
}

export interface AdminLiveRow {
  id: string;
  title: string;
  slug: string;
  priceCents: number;
  currency: string;
  playerType: string;
  status: string;
  isFeatured: boolean;
  category: { id: string; name: string };
}

interface AdminLivesManagerProps {
  initialLives: AdminLiveRow[];
  categories: CategoryOption[];
}

export function AdminLivesManager({
  initialLives,
  categories,
}: AdminLivesManagerProps) {
  const [lives, setLives] = useState<AdminLiveRow[]>(initialLives);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [streamUrl, setStreamUrl] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [priceBrl, setPriceBrl] = useState("29.90");
  const [accessDurationHours, setAccessDurationHours] = useState("24");
  const [playerType, setPlayerType] = useState("HLS");
  const [status, setStatus] = useState("PUBLISHED");
  const [isFeatured, setIsFeatured] = useState(false);
  const [tagsText, setTagsText] = useState("");

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      const priceCents = Math.round(Number.parseFloat(priceBrl) * 100);
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const response = await fetch("/api/admin/lives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          coverImageUrl,
          streamUrl,
          categoryId,
          priceCents,
          currency: "BRL",
          accessDurationHours: Number(accessDurationHours),
          playerType,
          status,
          isFeatured,
          tags,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.issues?.[0]?.message ?? data?.error ?? "Erro ao criar live.");
        return;
      }

      setLives((prev) => [data.live, ...prev]);
      setSuccess("Transmissão cadastrada com sucesso.");
      setShowForm(false);
      setTitle("");
      setDescription("");
      setCoverImageUrl("");
      setStreamUrl("");
      setTagsText("");
    } catch {
      setError("Falha de conexão ao cadastrar transmissão.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleTogglePublish(live: AdminLiveRow) {
    const nextStatus = live.status === "PUBLISHED" ? "UNPUBLISHED" : "PUBLISHED";
    const res = await fetch(`/api/admin/lives/${live.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const { live: updated } = await res.json();
      setLives((prev) => prev.map((l) => (l.id === live.id ? updated : l)));
    }
  }

  async function handleDuplicate(id: string) {
    const res = await fetch(`/api/admin/lives/${id}/duplicate`, {
      method: "POST",
    });
    if (res.ok) {
      const { live: copy } = await res.json();
      setLives((prev) => [copy, ...prev]);
      setSuccess("Transmissão duplicada como rascunho.");
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/lives/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLives((prev) => prev.filter((l) => l.id !== id));
      setSuccess("Transmissão removida.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
            Gerenciamento de Lives
          </h1>
          <p className="text-sm text-[#777386]">
            Somente administradores podem cadastrar, publicar e configurar
            transmissões externas autorizadas.
          </p>
        </div>

        <Button
          onClick={() => setShowForm((prev) => !prev)}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          {showForm ? "Cancelar" : "Nova Transmissão"}
        </Button>
      </div>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}
      {success && <AlertBanner variant="success">{success}</AlertBanner>}

      {showForm && (
        <Card className="p-6">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="live-title" className="block text-sm font-medium">
                Nome da live
              </label>
              <input
                id="live-title"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="live-cat" className="block text-sm font-medium">
                Categoria
              </label>
              <select
                id="live-cat"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="live-desc" className="block text-sm font-medium">
                Descrição
              </label>
              <textarea
                id="live-desc"
                required
                minLength={10}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-[#EAE7F1] p-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="live-cover" className="block text-sm font-medium">
                URL da Capa (HTTPS 2:3)
              </label>
              <input
                id="live-cover"
                type="url"
                required
                placeholder="https://cdn.exemplo.com/capa.webp"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="live-stream" className="block text-sm font-medium">
                Link de Transmissão Autorizado (HTTPS / anti-SSRF)
              </label>
              <input
                id="live-stream"
                type="url"
                required
                placeholder="https://stream.provedor.com/live.m3u8"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="live-price" className="block text-sm font-medium">
                Preço (BRL)
              </label>
              <input
                id="live-price"
                type="number"
                step="0.01"
                min="1"
                required
                value={priceBrl}
                onChange={(e) => setPriceBrl(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="live-duration" className="block text-sm font-medium">
                Validade do acesso (horas)
              </label>
              <select
                id="live-duration"
                value={accessDurationHours}
                onChange={(e) => setAccessDurationHours(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              >
                <option value="24">24 horas</option>
                <option value="168">7 dias (168h)</option>
                <option value="720">30 dias (720h)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="live-player" className="block text-sm font-medium">
                Tipo de Player
              </label>
              <select
                id="live-player"
                value={playerType}
                onChange={(e) => setPlayerType(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              >
                <option value="HLS">HLS</option>
                <option value="M3U8">M3U8</option>
                <option value="EMBED">Player Incorporado</option>
                <option value="HTTPS">HTTPS Autorizado</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="live-status" className="block text-sm font-medium">
                Status inicial
              </label>
              <select
                id="live-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              >
                <option value="PUBLISHED">Publicada</option>
                <option value="DRAFT">Rascunho</option>
                <option value="SCHEDULED">Agendada</option>
              </select>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="live-tags" className="block text-sm font-medium">
                Tags (separadas por vírgula)
              </label>
              <input
                id="live-tags"
                placeholder="vip, exclusivo, hd"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              <span>Destacar na homepage</span>
            </label>

            <div className="md:col-span-2">
              <Button type="submit" isLoading={isSubmitting}>
                Salvar Transmissão
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] bg-[#F8F7FC] text-xs uppercase text-[#777386]">
            <tr>
              <th className="px-4 py-3">Transmissão</th>
              <th className="px-4 py-3">Categoria</th>
              <th className="px-4 py-3">Preço</th>
              <th className="px-4 py-3">Player</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {lives.map((live) => (
              <tr key={live.id} className="hover:bg-[#F8F7FC]/60">
                <td className="px-4 py-3 font-medium text-[#171421]">
                  {live.title}
                </td>
                <td className="px-4 py-3 text-[#777386]">{live.category.name}</td>
                <td className="px-4 py-3 font-semibold">
                  {(live.priceCents / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: live.currency,
                  })}
                </td>
                <td className="px-4 py-3 text-xs text-[#777386]">
                  {live.playerType}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    tone={live.status === "PUBLISHED" ? "new" : "neutral"}
                  >
                    {live.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleTogglePublish(live)}
                      title={
                        live.status === "PUBLISHED"
                          ? "Despublicar"
                          : "Publicar"
                      }
                    >
                      {live.status === "PUBLISHED" ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Globe className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDuplicate(live.id)}
                      title="Duplicar"
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(live.id)}
                      title="Excluir"
                    >
                      <Trash2
                        className="h-4 w-4 text-red-600"
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
