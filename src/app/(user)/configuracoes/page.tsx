"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AlertBanner } from "@/components/ui/AlertBanner";

export default function ConfiguracoesPage() {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("BRL");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(name.trim() ? { name: name.trim(), displayName: name.trim() } : {}),
          preferredCurrency: currency,
        }),
      });
      if (res.ok) {
        setStatusMsg("Preferências atualizadas com sucesso.");
      } else {
        setStatusMsg("Não foi possível atualizar suas preferências.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRevokeAllSessions() {
    const res = await fetch("/api/auth/sessions", { method: "DELETE" });
    if (res.ok) {
      setStatusMsg("Todas as sessões em outros dispositivos foram encerradas.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Configurações & Segurança
        </h1>
        <p className="text-sm text-[#777386]">
          Gerencie suas preferências, dispositivos conectados e direitos LGPD.
        </p>
      </div>

      {statusMsg && <AlertBanner variant="info">{statusMsg}</AlertBanner>}

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4 max-w-md">
          <div className="space-y-1.5">
            <label htmlFor="cfg-name" className="block text-sm font-medium">
              Nome de exibição
            </label>
            <input
              id="cfg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Atualizar nome..."
              className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-currency" className="block text-sm font-medium">
              Moeda preferida
            </label>
            <select
              id="cfg-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#EAE7F1] px-3.5 text-sm"
            >
              <option value="BRL">BRL (R$)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          <Button type="submit" isLoading={saving}>
            Salvar Preferências
          </Button>
        </form>
      </Card>

      <Card className="space-y-3 p-6">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
          Controle de Dispositivos
        </h2>
        <p className="text-sm text-[#777386]">
          Encerre sessões ativas em outros navegadores ou dispositivos.
        </p>
        <Button variant="outline" onClick={handleRevokeAllSessions}>
          Encerrar todas as sessões ativas
        </Button>
      </Card>
    </div>
  );
}
