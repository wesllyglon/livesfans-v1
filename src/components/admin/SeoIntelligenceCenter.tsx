"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Bot,
  CheckCircle2,
  FileText,
  Globe,
  KeyRound,
  Link2,
  Play,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type SectionId =
  | "overview"
  | "keywords"
  | "keyword-groups"
  | "content"
  | "ai-writer"
  | "creator-seo"
  | "international"
  | "technical"
  | "sitemaps"
  | "robots"
  | "canonical"
  | "schema"
  | "redirects"
  | "backlinks"
  | "integrations"
  | "analytics"
  | "audits"
  | "automation"
  | "ai-config"
  | "settings";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "overview", label: "1. Overview Dashboard" },
  { id: "keywords", label: "2. Keyword Intelligence" },
  { id: "keyword-groups", label: "3. Keyword Groups" },
  { id: "content", label: "4. Content Manager" },
  { id: "ai-writer", label: "5. AI Writing Assistant" },
  { id: "creator-seo", label: "6. Creator SEO" },
  { id: "international", label: "7. International SEO" },
  { id: "technical", label: "8. Technical SEO" },
  { id: "sitemaps", label: "9. XML Sitemap Manager" },
  { id: "robots", label: "10. Robots.txt Manager" },
  { id: "canonical", label: "11. Canonical Manager" },
  { id: "schema", label: "12. Schema Manager" },
  { id: "redirects", label: "13. Redirect Manager" },
  { id: "backlinks", label: "14. Backlink Manager" },
  { id: "integrations", label: "15. Google Integrations" },
  { id: "analytics", label: "16. Organic Analytics" },
  { id: "audits", label: "17. SEO Audits" },
  { id: "automation", label: "18. Automation Center" },
  { id: "ai-config", label: "19. AI Configuration" },
  { id: "settings", label: "20. SEO Settings" },
];

interface DashboardData {
  summary: {
    keywordsCount: number;
    keywordGroupsCount: number;
    publishedContentCount: number;
    pendingApprovalsCount: number;
    creatorsCount: number;
    publishedLivesCount: number;
    redirectsCount: number;
    backlinksCount: number;
  };
  latestAudit: {
    id: string;
    score: number;
    pagesScanned: number;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    issues: Array<{
      id: string;
      severity: string;
      category: string;
      url: string;
      message: string;
    }>;
  } | null;
  sitemaps: Array<{
    id: string;
    name: string;
    urlPath: string;
    urlCount: number;
    isValidXml: boolean;
    lastGeneratedAt: string | null;
  }>;
  recentLogs: Array<{
    id: string;
    jobName: string;
    scheduleType: string;
    status: string;
    itemsProcessed: number;
    startedAt: string;
  }>;
  markets: Array<{
    code: string;
    label: string;
    countryCode: string;
    isEnabled: boolean;
    isDefault: boolean;
  }>;
  integrations: Array<{
    provider: string;
    isConnected: boolean;
    lastSyncAt: string | null;
    lastError: string | null;
  }>;
  conversions: {
    totalUsers: number;
    totalPreviews: number;
    activeSubscriptions: number;
    approvedPaymentsCount: number;
    approvedRevenueCents: number;
  };
}

interface KeywordItem {
  id: string;
  keyword: string;
  locale: string;
  clusterGroup: string;
  intent: string;
  priority: string;
  targetPath: string | null;
  opportunity: { score: number; metricsValidated: boolean };
}

interface ContentItem {
  id: string;
  slug: string;
  locale: string;
  title: string;
  status: string;
  qualityScore: number;
  _count: { versions: number };
}

export function SeoIntelligenceCenter() {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [keywords, setKeywords] = useState<KeywordItem[]>([]);
  const [keywordsTotal, setKeywordsTotal] = useState(0);
  const [keywordQuery, setKeywordQuery] = useState("");
  const [keywordLocale, setKeywordLocale] = useState("");
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [aiEntityKey, setAiEntityKey] = useState("guia-lives-exclusivas");
  const [aiTask, setAiTask] = useState<"ARTICLE_DRAFT" | "SEO_METADATA">(
    "ARTICLE_DRAFT"
  );
  const [integrationProvider, setIntegrationProvider] = useState<
    "GOOGLE_SEARCH_CONSOLE" | "GOOGLE_ANALYTICS_4" | "BING_WEBMASTER" | "AI_PROVIDER"
  >("GOOGLE_SEARCH_CONSOLE");
  const [integrationKey, setIntegrationKey] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/seo/dashboard");
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setErrorMessage(err.error ?? "Erro ao carregar painel SEO.");
        return;
      }
      setDashboard((await res.json()) as DashboardData);
    } catch {
      setErrorMessage("Falha de conexão ao carregar métricas SEO.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadKeywords = useCallback(async () => {
    const params = new URLSearchParams({ take: "30" });
    if (keywordQuery) params.set("q", keywordQuery);
    if (keywordLocale) params.set("locale", keywordLocale);
    const res = await fetch(`/api/seo/keywords?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setKeywords(data.items ?? []);
      setKeywordsTotal(data.total ?? 0);
    }
  }, [keywordQuery, keywordLocale]);

  const loadContents = useCallback(async () => {
    const res = await fetch("/api/seo/content");
    if (res.ok) {
      const data = await res.json();
      setContents(data.items ?? []);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
    void loadKeywords();
    void loadContents();
  }, [loadDashboard, loadKeywords, loadContents]);

  async function handleRunAudit() {
    setActionMessage(null);
    setErrorMessage(null);
    const res = await fetch("/api/seo/audits/run", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMessage(data.error ?? "Falha ao executar auditoria.");
      return;
    }
    setActionMessage(`Auditoria concluída com score ${data.score}/100.`);
    await loadDashboard();
  }

  async function handleRunAutomation(
    scheduleType: "DAILY" | "WEEKLY" | "MONTHLY" | "MANUAL"
  ) {
    setActionMessage(null);
    setErrorMessage(null);
    const res = await fetch("/api/seo/automation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scheduleType }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMessage(data.error ?? "Erro na automação.");
      return;
    }
    setActionMessage(`Rotina ${scheduleType} executada.`);
    await loadDashboard();
  }

  async function handleGenerateAi() {
    setActionMessage(null);
    setErrorMessage(null);
    const res = await fetch("/api/seo/content/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobType: aiTask,
        entityType: "ARTICLE",
        entityKey: aiEntityKey,
        locale: "pt-BR",
        promptContext: { slug: aiEntityKey, brand: "LivesFans.com" },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMessage(data.error ?? "Erro ao gerar conteúdo IA.");
      return;
    }
    setActionMessage("Job de IA concluído e enviado para aprovação editorial.");
    await loadDashboard();
  }

  async function handleApproveContent(
    contentId: string,
    action: "APPROVE" | "REJECT"
  ) {
    setActionMessage(null);
    const res = await fetch("/api/seo/content/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, contentId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMessage(data.error ?? "Falha ao atualizar status editorial.");
      return;
    }
    setActionMessage(
      action === "APPROVE" ? "Conteúdo publicado." : "Conteúdo retornado a rascunho."
    );
    await loadContents();
  }

  async function handleConnectIntegration() {
    setActionMessage(null);
    setErrorMessage(null);
    if (!integrationKey.trim()) {
      setErrorMessage("Informe a chave/token antes de conectar.");
      return;
    }
    const res = await fetch("/api/seo/integrations/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: integrationProvider,
        credentials: { apiKey: integrationKey.trim() },
      }),
    });
    if (!res.ok) {
      setErrorMessage("Erro ao salvar integração.");
      return;
    }
    setIntegrationKey("");
    setActionMessage(`Integração ${integrationProvider} salva e criptografada.`);
    await loadDashboard();
  }

  return (
    <div className="min-h-[82vh] rounded-3xl border border-[#2D2640] bg-[#0F0D18] text-slate-100 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2D2640] px-6 py-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            LivesFans Enterprise
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-white">
            SEO INTELLIGENCE
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-[#2D2640] bg-[#171421] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-[#8B5CF6]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Atualizar
          </button>
          <button
            type="button"
            onClick={handleRunAudit}
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
          >
            <Play className="h-3.5 w-3.5" />
            Executar Auditoria
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="mx-6 mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {actionMessage}
        </div>
      )}
      {errorMessage && (
        <div className="mx-6 mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-1 rounded-2xl border border-[#2D2640] bg-[#171421] p-3">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`w-full rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                activeSection === sec.id
                  ? "bg-[#8B5CF6] text-white"
                  : "text-slate-300 hover:bg-[#231D35] hover:text-white"
              }`}
            >
              {sec.label}
            </button>
          ))}
        </aside>

        <section className="space-y-6">
          {loading && !dashboard ? (
            <div className="rounded-2xl border border-[#2D2640] bg-[#171421] p-8 text-sm text-slate-400">
              Carregando dados do SEO Intelligence Engine...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-[#2D2640] bg-[#171421] p-4">
                  <p className="text-xs text-slate-400">Palavras-chave</p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {dashboard?.summary.keywordsCount ?? 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#2D2640] bg-[#171421] p-4">
                  <p className="text-xs text-slate-400">Score Auditoria</p>
                  <p className="mt-1 text-2xl font-bold text-[#A78BFA]">
                    {dashboard?.latestAudit?.score ?? "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#2D2640] bg-[#171421] p-4">
                  <p className="text-xs text-slate-400">Assinaturas Ativas</p>
                  <p className="mt-1 text-2xl font-bold text-emerald-400">
                    {dashboard?.conversions.activeSubscriptions ?? 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#2D2640] bg-[#171421] p-4">
                  <p className="text-xs text-slate-400">Aprovações Pendentes</p>
                  <p className="mt-1 text-2xl font-bold text-amber-400">
                    {dashboard?.summary.pendingApprovalsCount ?? 0}
                  </p>
                </div>
              </div>

              {(activeSection === "keywords" ||
                activeSection === "keyword-groups" ||
                activeSection === "overview") && (
                <div className="space-y-4 rounded-2xl border border-[#2D2640] bg-[#171421] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-[#A78BFA]" />
                      <h2 className="text-sm font-semibold text-white">
                        Keyword Intelligence ({keywordsTotal} registradas)
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        value={keywordQuery}
                        onChange={(e) => setKeywordQuery(e.target.value)}
                        placeholder="Filtrar keyword..."
                        className="rounded-xl border border-[#2D2640] bg-[#0F0D18] px-3 py-1.5 text-xs text-white outline-none focus:border-[#8B5CF6]"
                      />
                      <select
                        value={keywordLocale}
                        onChange={(e) => setKeywordLocale(e.target.value)}
                        className="rounded-xl border border-[#2D2640] bg-[#0F0D18] px-3 py-1.5 text-xs text-white"
                      >
                        <option value="">Todos idiomas</option>
                        <option value="pt-BR">pt-BR</option>
                        <option value="en">en</option>
                        <option value="es">es</option>
                      </select>
                      <button
                        type="button"
                        onClick={loadKeywords}
                        className="rounded-xl bg-[#2D2640] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8B5CF6]"
                      >
                        Buscar
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#2D2640] text-slate-400">
                        <tr>
                          <th className="py-2 pr-3">Palavra-chave</th>
                          <th className="py-2 pr-3">Idioma</th>
                          <th className="py-2 pr-3">Grupo</th>
                          <th className="py-2 pr-3">Intenção</th>
                          <th className="py-2 pr-3">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2D2640]/60">
                        {keywords.slice(0, 12).map((kw) => (
                          <tr key={kw.id}>
                            <td className="py-2 pr-3 font-medium text-white">
                              {kw.keyword}
                            </td>
                            <td className="py-2 pr-3 text-slate-300">
                              {kw.locale}
                            </td>
                            <td className="py-2 pr-3 text-slate-300">
                              {kw.clusterGroup}
                            </td>
                            <td className="py-2 pr-3 text-slate-300">
                              {kw.intent}
                            </td>
                            <td className="py-2 pr-3 font-semibold text-[#A78BFA]">
                              {kw.opportunity.score}
                            </td>
                          </tr>
                        ))}
                        {keywords.length === 0 && (
                          <tr>
                            <td
                              colSpan={5}
                              className="py-4 text-center text-slate-400"
                            >
                              Conecte o MySQL e rode o seed para visualizar as
                              10.000+ palavras-chave.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {(activeSection === "content" || activeSection === "ai-writer") && (
                <div className="space-y-4 rounded-2xl border border-[#2D2640] bg-[#171421] p-5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#A78BFA]" />
                    <h2 className="text-sm font-semibold text-white">
                      AI Writing Assistant & Aprovação Editorial
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <input
                      value={aiEntityKey}
                      onChange={(e) => setAiEntityKey(e.target.value)}
                      placeholder="Slug do artigo/entidade"
                      className="rounded-xl border border-[#2D2640] bg-[#0F0D18] px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={aiTask}
                      onChange={(e) =>
                        setAiTask(
                          e.target.value as "ARTICLE_DRAFT" | "SEO_METADATA"
                        )
                      }
                      className="rounded-xl border border-[#2D2640] bg-[#0F0D18] px-3 py-2 text-xs text-white"
                    >
                      <option value="ARTICLE_DRAFT">Gerar Rascunho de Artigo</option>
                      <option value="SEO_METADATA">Gerar Metadados SEO</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleGenerateAi}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      Gerar com IA
                    </button>
                  </div>

                  <div className="space-y-2">
                    {contents.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2D2640] bg-[#0F0D18] p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-white">{c.title}</p>
                          <p className="text-slate-400">
                            {c.locale} • {c.status} • Score {c.qualityScore} •{" "}
                            {c._count.versions} versões
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleApproveContent(c.id, "APPROVE")}
                            className="rounded-lg bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-500"
                          >
                            Aprovar e Publicar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveContent(c.id, "REJECT")}
                            className="rounded-lg border border-[#2D2640] px-3 py-1 text-slate-300 hover:bg-[#231D35]"
                          >
                            Rascunho
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(activeSection === "integrations" ||
                activeSection === "ai-config") && (
                <div className="space-y-4 rounded-2xl border border-[#2D2640] bg-[#171421] p-5">
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-[#A78BFA]" />
                    <h2 className="text-sm font-semibold text-white">
                      Integrações OAuth / APIs Criptografadas
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <select
                      value={integrationProvider}
                      onChange={(e) =>
                        setIntegrationProvider(
                          e.target.value as typeof integrationProvider
                        )
                      }
                      className="rounded-xl border border-[#2D2640] bg-[#0F0D18] px-3 py-2 text-xs text-white"
                    >
                      <option value="GOOGLE_SEARCH_CONSOLE">
                        Google Search Console
                      </option>
                      <option value="GOOGLE_ANALYTICS_4">
                        Google Analytics 4
                      </option>
                      <option value="BING_WEBMASTER">Bing Webmaster Tools</option>
                      <option value="AI_PROVIDER">Provedor de IA</option>
                    </select>
                    <input
                      type="password"
                      value={integrationKey}
                      onChange={(e) => setIntegrationKey(e.target.value)}
                      placeholder="API Key / Access Token"
                      className="min-w-[240px] flex-1 rounded-xl border border-[#2D2640] bg-[#0F0D18] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleConnectIntegration}
                      className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                    >
                      Salvar Criptografado
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {dashboard?.integrations.map((intg) => (
                      <div
                        key={intg.provider}
                        className="flex items-center justify-between rounded-xl border border-[#2D2640] bg-[#0F0D18] p-3 text-xs"
                      >
                        <span className="font-medium text-white">
                          {intg.provider}
                        </span>
                        <span
                          className={
                            intg.isConnected
                              ? "text-emerald-400"
                              : "text-slate-400"
                          }
                        >
                          {intg.isConnected ? "Conectado" : "Desconectado"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(activeSection === "international" ||
                activeSection === "sitemaps" ||
                activeSection === "automation" ||
                activeSection === "audits" ||
                activeSection === "technical" ||
                activeSection === "robots" ||
                activeSection === "canonical" ||
                activeSection === "schema" ||
                activeSection === "redirects" ||
                activeSection === "backlinks" ||
                activeSection === "analytics" ||
                activeSection === "creator-seo" ||
                activeSection === "settings") && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-3 rounded-2xl border border-[#2D2640] bg-[#171421] p-5">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-[#A78BFA]" />
                      <h3 className="text-sm font-semibold text-white">
                        Mercados Internacionais
                      </h3>
                    </div>
                    <div className="space-y-2 text-xs">
                      {dashboard?.markets.map((m) => (
                        <div
                          key={m.code}
                          className="flex items-center justify-between rounded-lg bg-[#0F0D18] px-3 py-2"
                        >
                          <span>
                            {m.label} ({m.code})
                          </span>
                          <span
                            className={
                              m.isEnabled
                                ? "font-semibold text-emerald-400"
                                : "text-slate-400"
                            }
                          >
                            {m.isEnabled ? "Ativo" : "Aguardando tradução"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-[#2D2640] bg-[#171421] p-5">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-[#A78BFA]" />
                      <h3 className="text-sm font-semibold text-white">
                        Automation Center (Hostinger Cron)
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(["DAILY", "WEEKLY", "MONTHLY", "MANUAL"] as const).map(
                        (sched) => (
                          <button
                            key={sched}
                            type="button"
                            onClick={() => handleRunAutomation(sched)}
                            className="rounded-xl border border-[#2D2640] bg-[#0F0D18] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#8B5CF6]"
                          >
                            Executar {sched}
                          </button>
                        )
                      )}
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-300">
                      {dashboard?.recentLogs.slice(0, 5).map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between rounded-lg bg-[#0F0D18] px-3 py-1.5"
                        >
                          <span>{log.jobName}</span>
                          <span className="text-[#A78BFA]">{log.status}</span>
                        </div>
                      ))}
                      {(dashboard?.recentLogs.length ?? 0) === 0 && (
                        <p className="text-slate-400">
                          Nenhuma execução registrada ainda.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 rounded-2xl border border-[#2D2640] bg-[#171421] p-5 text-xs text-slate-300">
                    <div className="flex items-center gap-2 text-white">
                      <FileText className="h-4 w-4 text-[#A78BFA]" />
                      <h3 className="text-sm font-semibold">
                        Sitemaps, Robots & Canonical
                      </h3>
                    </div>
                    <p>
                      Sitemap Index: <code>/sitemap.xml</code> • Robots:{" "}
                      <code>/robots.txt</code>
                    </p>
                    <p>
                      Redirects ativos: {dashboard?.summary.redirectsCount ?? 0}{" "}
                      • Backlinks monitorados:{" "}
                      {dashboard?.summary.backlinksCount ?? 0}
                    </p>
                    <p className="flex items-center gap-1.5 text-emerald-400">
                      <ShieldCheck className="h-4 w-4" />
                      Compliance Adulto (+18): meta rating=&quot;adult&quot;
                      ativo
                    </p>
                  </div>

                  <div className="space-y-2 rounded-2xl border border-[#2D2640] bg-[#171421] p-5 text-xs text-slate-300">
                    <div className="flex items-center gap-2 text-white">
                      <Link2 className="h-4 w-4 text-[#A78BFA]" />
                      <h3 className="text-sm font-semibold">
                        Resumo de Conversão & Criadores
                      </h3>
                    </div>
                    <p>
                      Criadores ativos: {dashboard?.summary.creatorsCount ?? 0}{" "}
                      • Lives publicadas:{" "}
                      {dashboard?.summary.publishedLivesCount ?? 0}
                    </p>
                    <p>
                      Prévias 60s: {dashboard?.conversions.totalPreviews ?? 0} •
                      Pagamentos aprovados:{" "}
                      {dashboard?.conversions.approvedPaymentsCount ?? 0}
                    </p>
                    <p className="flex items-center gap-1.5 text-[#A78BFA]">
                      <CheckCircle2 className="h-4 w-4" />
                      <Settings className="h-3.5 w-3.5" />
                      Pronto para operação em Hostinger Cloud Startup
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
