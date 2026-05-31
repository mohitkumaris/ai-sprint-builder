"use client";

import { useEffect, useState, type ReactNode } from "react";
import JSZip from "jszip";
import type { Architecture, Epic, HealthResponse, SprintResponse } from "@/lib/types";

const tabs = ["Brief", "Architecture", "Sprint", "Repo", "Execution"] as const;
type Tab = (typeof tabs)[number];

const demoIdeas = [
  "Build a YouTube Analytics MVP for creators",
  "Build a Grocery Delivery MVP for neighborhood stores",
  "Build an AI Resume Reviewer MVP for job seekers",
] as const;

const agentSequence = ["Product Agent", "Architect Agent", "Backend Agent", "Frontend Agent", "QA Agent"] as const;
const overlayAgents = [
  { name: "Product Agent", statusText: "Drafting PRD..." },
  { name: "Architect Agent", statusText: "Mapping infra..." },
  { name: "Backend Agent", statusText: "Scaffolding API..." },
  { name: "Frontend Agent", statusText: "Planning interface..." },
  { name: "QA Agent", statusText: "Validating readiness..." },
] as const;
const executionWorkflow = [
  {
    agent: "Product Agent",
    items: ["Product scope", "MVP features", "Target users"],
  },
  {
    agent: "Architect Agent",
    items: ["Frontend/backend architecture", "API planning", "Infrastructure plan"],
  },
  {
    agent: "Backend Agent",
    items: ["API scaffolding", "Service structure", "Data contracts"],
  },
  {
    agent: "Frontend Agent",
    items: ["UI scaffolds", "Dashboard flows", "User workflows"],
  },
  {
    agent: "QA Agent",
    items: ["MVP readiness", "Validation checks", "Go-live checklist"],
  },
] as const;

const localFallback: SprintResponse = {
  product_summary:
    "Build a YouTube Analytics MVP for creators is a focused MVP that turns channel data into weekly growth decisions and creator-ready execution plans.",
  personas: [
    { name: "Growth Creator", segment: "10k-250k subscribers", needs: ["spot winning topics", "plan better videos", "track growth loops"] },
    { name: "Creator Operator", segment: "small creator teams", needs: ["share reports", "prioritize edits", "coordinate weekly experiments"] },
  ],
  mvp_features: [
    { name: "Insight brief", description: "Summarizes the product promise, user needs, and metrics.", priority: "must-have" },
    { name: "Sprint planner", description: "Creates epics, stories, tasks, owners, and estimates.", priority: "must-have" },
    { name: "Repo preview", description: "Shows a practical scaffold before implementation starts.", priority: "should-have" },
  ],
  architecture: {
    frontend: ["Next.js", "TypeScript", "Tailwind dashboard"],
    backend: ["FastAPI", "Pydantic", "OpenAI/Azure service wrapper"],
    database: ["Stateless MVP", "Postgres-ready later"],
    ai_layer: ["Strict JSON prompt", "Schema validation", "Demo fallback"],
    infra: ["Local demo", "Vercel-ready frontend", "ASGI backend"],
  },
  apis: [{ method: "POST", path: "/api/generate-sprint", purpose: "Generate a full sprint plan." }],
  sprint_backlog: [
    {
      id: "EPIC-1",
      title: "Demo generation flow",
      stories: [
        {
          id: "STORY-1.1",
          title: "Generate and render a sprint plan",
          tasks: [
            { id: "TASK-1", title: "Build prompt form", owner: "Frontend Agent", estimate_hours: 3 },
            { id: "TASK-2", title: "Wire API endpoint", owner: "Backend Agent", estimate_hours: 3 },
          ],
        },
      ],
    },
  ],
  repo_structure: [
    { path: "frontend/", purpose: "Next.js dashboard" },
    { path: "backend/", purpose: "FastAPI generation API" },
    { path: "docs/", purpose: "Hackathon planning artifacts" },
  ],
  execution_timeline: [
    { day: "Step 1", agent: "Product Agent", focus: "Product scope", deliverable: "MVP features and target users" },
    { day: "Step 2", agent: "Architect Agent", focus: "Architecture planning", deliverable: "API and infrastructure plan" },
    { day: "Step 3", agent: "Backend Agent", focus: "Backend implementation", deliverable: "API scaffold and data contracts" },
    { day: "Step 4", agent: "Frontend Agent", focus: "Frontend implementation", deliverable: "Dashboard UI and user workflows" },
    { day: "Step 5", agent: "QA Agent", focus: "Release readiness", deliverable: "Validation checks and go-live checklist" },
  ],
  source: "demo",
};

export function SprintDashboard() {
  const [idea, setIdea] = useState<string>(demoIdeas[0]);
  const [selectedIdea, setSelectedIdea] = useState<string>(demoIdeas[0]);
  const [activeTab, setActiveTab] = useState<Tab>("Brief");
  const [result, setResult] = useState<SprintResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerationComplete, setIsGenerationComplete] = useState(false);
  const [isIdeaSwitching, setIsIdeaSwitching] = useState(false);
  const [agentStep, setAgentStep] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [backendReachable, setBackendReachable] = useState(true);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
  const shownResult = result ?? localFallback;
  const hasGeneratedResult = Boolean(result);

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch(`${apiBaseUrl}/api/health`, { cache: "no-store" });
        if (!response.ok) {
          throw new Error("health request failed");
        }
        const data = (await response.json()) as HealthResponse;
        setHealth(data);
        setBackendReachable(true);
      } catch {
        setBackendReachable(false);
        setHealth(null);
      }
    }

    void checkHealth();
  }, [apiBaseUrl]);

  async function handleGenerate() {
    const currentIdea = idea.trim();
    if (currentIdea.length < 3) {
      setMessage("Please enter a slightly more detailed idea before generating.");
      return;
    }

    setIsLoading(true);
    setIsGenerationComplete(false);
    setMessage(null);
    setAgentStep(0);
    let generationSucceeded = false;

    const interval = window.setInterval(() => {
      setAgentStep((prev) => (prev < agentSequence.length - 1 ? prev + 1 : prev));
    }, 650);

    try {
      const response = await fetch(`${apiBaseUrl}/api/generate-sprint`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: currentIdea }),
      });

      if (!response.ok) {
        const raw = await response.text();
        const detail = raw.slice(0, 500) || "no response body";
        console.warn("Generate sprint failed", {
          status: response.status,
          statusText: response.statusText,
          body: detail,
          url: `${apiBaseUrl}/api/generate-sprint`,
        });
        setBackendReachable(true);
        setMessage(`Generate API failed (${response.status}: ${response.statusText || "unknown"}). ${detail}`);
        setResult(localFallback);
        return;
      }

      const data = (await response.json()) as SprintResponse;
      setResult(data);
      setActiveTab("Brief");
      setBackendReachable(true);
      generationSucceeded = true;
    } catch (error) {
      console.warn("Generate sprint network error", {
        error,
        url: `${apiBaseUrl}/api/generate-sprint`,
      });
      setResult(localFallback);
      setBackendReachable(false);
      const reason = error instanceof Error ? error.message : "network_error";
      setMessage(`Backend is currently unreachable (${reason}). Showing deterministic Demo Mode output.`);
    } finally {
      window.clearInterval(interval);
      if (generationSucceeded) {
        setAgentStep(agentSequence.length - 1);
        setIsGenerationComplete(true);
        window.setTimeout(() => {
          setIsLoading(false);
          setIsGenerationComplete(false);
        }, 550);
      } else {
        setIsGenerationComplete(false);
        window.setTimeout(() => setIsLoading(false), 250);
      }
    }
  }

  function resetForIdeaChange(next: string) {
    setIdea(next);
    setSelectedIdea(next);
    setResult(null);
    setActiveTab("Brief");
    setAgentStep(0);
    setMessage(null);
    setIsIdeaSwitching(true);
    window.setTimeout(() => setIsIdeaSwitching(false), 250);
  }

  function applyDemoIdea() {
    const choices = demoIdeas.filter((item) => item !== selectedIdea);
    const next = choices.length ? choices[Math.floor(Math.random() * choices.length)] : demoIdeas[0];
    resetForIdeaChange(next);
  }

  function selectDemoIdea(next: string) {
    if (next === selectedIdea) {
      return;
    }
    resetForIdeaChange(next);
  }

  function downloadTextFile(filename: string, content: string) {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  function buildArtifacts(currentResult: SprintResponse, currentIdea: string): Record<string, string> {
    return {
      "brief.md": buildMarkdown("brief", currentResult, currentIdea),
      "architecture.md": buildMarkdown("architecture", currentResult, currentIdea),
      "sprint.md": buildMarkdown("sprint", currentResult, currentIdea),
      "repo.md": buildMarkdown("repo", currentResult, currentIdea),
    };
  }

  function downloadMarkdown(kind: "brief" | "architecture" | "sprint" | "repo") {
    if (!hasGeneratedResult || !result) {
      return;
    }
    const artifacts = buildArtifacts(result, idea);
    const filenameByKind: Record<typeof kind, string> = {
      brief: "brief.md",
      architecture: "architecture.md",
      sprint: "sprint.md",
      repo: "repo.md",
    };
    const fileName = filenameByKind[kind];
    downloadTextFile(fileName, artifacts[fileName]);
  }

  async function downloadAllMarkdownFiles() {
    if (!hasGeneratedResult || !result) {
      return;
    }

    try {
      const zip = new JSZip();
      const artifacts = buildArtifacts(result, idea);
      Object.entries(artifacts).forEach(([filename, content]) => {
        zip.file(filename, content);
      });

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "ai-sprint-builder-artifacts.zip";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      setMessage("Unable to generate zip download. Please try again.");
    }
  }

  const providerBadge = getProviderBadge(health, backendReachable);

  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-10 font-body text-[#d7dce6] sm:px-6 lg:px-8">
      <header className="sticky top-0 z-20 -mx-4 border-b border-[#404752] bg-[#0e0e0e]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="ui-mono text-lg text-[#a3c9ff]">⚡</span>
            <h1 className="text-2xl font-semibold tracking-tight text-[#a3c9ff]">AI Sprint Builder</h1>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <div className="rounded-full border border-[#404752] px-3 py-1 text-[11px] text-[#61dbb4] ui-mono">
              ● {providerBadge}
            </div>
            <div className="rounded-full border border-[#404752] px-3 py-1 text-[11px] text-[#c0c7d3] ui-mono">
              OpenAI x Outskill Hackathon
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto mt-8 w-full max-w-7xl space-y-5">
        <div className="flex flex-wrap items-center gap-3 sm:hidden">
          <div className="rounded-full border border-[#404752] bg-[#0e0e0e]/80 px-3 py-1 text-[11px] ui-mono text-[#61dbb4]">
            ● {providerBadge}
          </div>
          <div className="rounded-full border border-[#404752] bg-[#0e0e0e]/80 px-3 py-1 text-[11px] ui-mono text-[#c0c7d3]">
            OpenAI x Outskill Hackathon
          </div>
        </div>

        <h2 className="max-w-4xl text-4xl font-semibold leading-[1.02] text-[#eef2f8] sm:text-6xl">Turn one raw idea into a buildable sprint.</h2>
        <p className="max-w-3xl text-lg leading-8 text-[#aeb7c6]">
          AI Sprint Builder generates the product brief, technical architecture, MVP scope, backlog, repo scaffold,
          and execution workflow your team needs.
        </p>
      </section>

      <section className="mx-auto mt-8 w-full max-w-7xl rounded-2xl border border-[#404752] bg-[#201f1f]/80 p-4 shadow-[0_0_0_1px_rgba(64,71,82,0.3)] backdrop-blur sm:p-6">
        <label htmlFor="idea" className="ui-mono mb-3 block text-xs uppercase tracking-[0.14em] text-[#c0c7d3]">
          Product idea
        </label>
        <div className="mb-3 flex flex-wrap gap-2">
          <button onClick={applyDemoIdea} className="forge-chip">Try Demo Idea</button>
          {demoIdeas.map((item) => (
            <button
              key={item}
              onClick={() => selectDemoIdea(item)}
              className={`forge-chip ${selectedIdea === item ? "border-[#a3c9ff] bg-[#131313] text-[#a3c9ff]" : ""}`}
            >
              {shortIdea(item)}
            </button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <textarea
            id="idea"
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            className={`min-h-36 w-full resize-none rounded-xl border border-[#404752] bg-[#0e0e0e] p-5 text-lg leading-8 text-[#e9edf5] outline-none transition placeholder:text-[#6f7886] focus:border-[#a3c9ff] ${isIdeaSwitching ? "opacity-70" : "opacity-100"}`}
            placeholder="Describe your product idea here. Be as vague or as detailed as you like..."
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading || idea.trim().length < 3}
            className="ui-mono h-14 rounded-xl bg-[#0078d4] px-8 text-lg font-bold text-white transition hover:bg-[#1988dd] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Generating" : "Generate Sprint"}
          </button>
        </div>
        {message ? <p className="mt-3 rounded-lg border border-[#404752] bg-[#0e0e0e] px-3 py-2 text-sm text-[#f3b9a6]">{message}</p> : null}
      </section>

      {isLoading ? <GenerateOverlay step={agentStep} isComplete={isGenerationComplete} /> : null}

      <section className="mx-auto mt-8 w-full max-w-7xl rounded-2xl border border-[#404752] bg-[#201f1f]/75 p-4 backdrop-blur sm:p-6">
        <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-3">
            <button
              onClick={() => downloadMarkdown("brief")}
              disabled={!hasGeneratedResult}
              className="forge-chip w-full text-center disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Brief.md
            </button>
            <button
              onClick={() => downloadMarkdown("architecture")}
              disabled={!hasGeneratedResult}
              className="forge-chip w-full text-center disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Architecture.md
            </button>
            <button
              onClick={() => downloadMarkdown("sprint")}
              disabled={!hasGeneratedResult}
              className="forge-chip w-full text-center disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Sprint.md
            </button>
            <button
              onClick={() => downloadMarkdown("repo")}
              disabled={!hasGeneratedResult}
              className="forge-chip w-full text-center disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Repo.md
            </button>
          </div>
          <button
            onClick={downloadAllMarkdownFiles}
            disabled={!hasGeneratedResult}
            className="forge-chip w-full text-center disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto"
          >
            ↓ All .md files
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3 sm:pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`ui-mono w-full rounded-full border px-3 py-2 text-center text-[11px] uppercase tracking-[0.12em] transition sm:w-auto sm:px-5 sm:text-sm sm:tracking-[0.16em] ${
                activeTab === tab
                  ? "border-[#a3c9ff] bg-[#131313] text-[#a3c9ff]"
                  : "border-[#404752] bg-[#0e0e0e] text-[#aeb7c6] hover:border-[#a3c9ff] hover:text-[#d7dce6]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {!result && !isLoading ? <EmptyState /> : <ResultPanel tab={activeTab} result={shownResult} />}
      </section>
    </main>
  );
}

function getProviderBadge(health: HealthResponse | null, backendReachable: boolean): string {
  if (!backendReachable || !health) {
    return "Demo Mode";
  }

  if (health.provider === "azure" && health.mode === "live" && health.key_configured) {
    return "Live · Azure OpenAI";
  }

  if (health.mode === "fallback") {
    return "Demo Mode";
  }

  if (health.provider === "openai") {
    return "Live · OpenAI";
  }

  return "Demo Mode";
}

function shortIdea(idea: string): string {
  if (idea.includes("YouTube")) return "YouTube Analytics SaaS";
  if (idea.includes("Grocery")) return "Grocery Delivery MVP";
  if (idea.includes("Resume")) return "AI Resume Reviewer";
  return "Demo Idea";
}

function AgentLoader({ step }: { step: number }) {
  return (
    <section className="mx-auto mt-8 w-full max-w-7xl rounded-2xl border border-[#404752] bg-[#201f1f]/75 p-4 backdrop-blur sm:p-6">
      <h2 className="text-2xl font-semibold text-[#eef2f8]">AI Agent Pipeline</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {agentSequence.map((agent, index) => {
          const status = index < step ? "done" : index === step ? "active" : "waiting";
          return (
            <div
              key={agent}
              className={`rounded-xl border p-3 text-center transition ${
                status === "done"
                  ? "border-[#61dbb4] bg-[#10281f] text-[#61dbb4]"
                  : status === "active"
                    ? "border-[#a3c9ff] bg-[#0f1d2b] text-[#a3c9ff]"
                    : "border-[#404752] bg-[#131313] text-[#aeb7c6]"
              }`}
            >
              <p className="ui-mono text-[10px] uppercase tracking-[0.16em]">{status}</p>
              <p className="mt-1 text-sm font-semibold">{agent}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function GenerateOverlay({ step, isComplete }: { step: number; isComplete: boolean }) {
  const progress = getOverlayProgress(step, isComplete);
  const isQaValidating = step === overlayAgents.length - 1 && !isComplete;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#06090d]/65 px-4 backdrop-blur-lg">
      <div className="w-full max-w-xl rounded-2xl border border-[#404752] bg-[#1c1b1b]/96 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:p-6">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-center">
          <div className="ui-mono flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl border border-[#404752] bg-[#0e0e0e] text-3xl text-[#a3c9ff] shadow-[0_0_28px_rgba(163,201,255,0.35)]">
            ⚡
          </div>
          <div>
            <h3 className="text-4xl font-semibold tracking-tight text-[#eef2f8] sm:text-5xl">Generating Your Sprint</h3>
            {isQaValidating ? <p className="mt-1 text-sm text-[#aeb7c6]">Final validation in progress...</p> : null}
          </div>
        </div>

        <div className="mx-auto mt-5 w-full max-w-md">
          <div className="mb-2 flex items-center justify-between ui-mono text-[11px] uppercase tracking-[0.08em] text-[#aeb7c6]">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#353534]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0078d4] to-[#a3c9ff] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <ul className="mx-auto mt-5 w-full max-w-md space-y-2 rounded-xl border border-[#404752] bg-[#201f1f]/80 p-3">
          {overlayAgents.map((agent, index) => {
            const status =
              index < step || (isComplete && index === overlayAgents.length - 1)
                ? "done"
                : index === step
                  ? "active"
                  : "pending";
            return (
              <li
                key={agent.name}
                className={`ui-mono flex items-center gap-3 rounded-lg border px-3 py-2.5 transition ${
                  status === "done"
                    ? "border-[#2f5a4b] bg-[#132a22] text-[#61dbb4]"
                    : status === "active"
                      ? "border-[#2e5d8f] bg-[#122130] text-[#a3c9ff] shadow-[0_0_24px_rgba(97,219,180,0.2)]"
                      : "border-[#404752] bg-[#0e0e0e] text-[#7d8797]"
                }`}
              >
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full border text-[11px] ${
                    status === "active" ? "animate-pulse border-[#61dbb4] text-[#61dbb4]" : "border-current"
                  }`}
                >
                  {status === "done" ? "✓" : "–"}
                </span>
                <div>
                  <p className="text-sm">{agent.name}</p>
                  <p className="text-[11px] uppercase tracking-[0.08em] opacity-90">
                    {status === "pending" ? "Queued" : agent.statusText}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function getOverlayProgress(step: number, isComplete: boolean): number {
  if (isComplete) {
    return 100;
  }

  const clamped = Math.max(0, Math.min(step, 4));
  const inFlightMap = [15, 32, 52, 72, 90];
  return inFlightMap[clamped];
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-[#404752] bg-[#131313] p-8 text-center">
      <h3 className="text-3xl font-semibold text-[#eef2f8]">Ready when you are</h3>
      <p className="mt-2 text-[#aeb7c6]">
        Enter a product idea and click Generate to produce your brief, architecture, sprint, repo scaffold, and execution workflow.
      </p>
    </div>
  );
}

function ResultPanel({ tab, result }: { tab: Tab; result: SprintResponse }) {
  if (tab === "Brief") {
    return (
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card title="Product Summary"><p className="text-lg leading-8 text-[#d7dce6]">{result.product_summary}</p></Card>
        <Card title="Personas">
          <div className="grid gap-4 md:grid-cols-2">
            {result.personas.map((persona) => (
              <div key={persona.name} className="rounded-xl border border-[#404752] bg-[#131313] p-4">
                <h3 className="text-2xl font-semibold text-[#eef2f8]">{persona.name}</h3>
                <p className="text-sm text-[#61dbb4] ui-mono">{persona.segment}</p>
                <TagList items={persona.needs} />
              </div>
            ))}
          </div>
        </Card>
        <Card title="Core MVP Features">
          <div className="grid gap-3 md:grid-cols-2 lg:col-span-2">
            {result.mvp_features.map((feature) => (
              <div key={feature.name} className="rounded-xl border border-[#404752] bg-[#131313] p-4">
                <span className="ui-mono text-[11px] uppercase tracking-[0.14em] text-[#61dbb4]">{feature.priority}</span>
                <h3 className="mt-2 text-xl font-semibold text-[#eef2f8]">{feature.name}</h3>
                <p className="mt-2 text-sm text-[#aeb7c6]">{feature.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (tab === "Architecture") {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(Object.keys(result.architecture) as Array<keyof Architecture>).map((section) => (
          <Card key={section} title={formatArchitectureSectionTitle(section)}><TagList items={result.architecture[section]} /></Card>
        ))}
        <Card title="API List">
          <div className="space-y-3">
            {result.apis.map((api) => (
              <div key={`${api.method}-${api.path}`} className="rounded-xl border border-[#404752] bg-[#131313] p-4">
                <p className="font-semibold text-[#eef2f8]"><span className="text-[#a3c9ff] ui-mono">{api.method}</span> {api.path}</p>
                <p className="text-sm text-[#aeb7c6]">{api.purpose}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (tab === "Sprint") {
    return (
      <div className="space-y-5">
        {result.sprint_backlog.map((epic) => (
          <Card key={epic.id} title={`${epic.id}: ${epic.title}`}>
            <div className="space-y-4">
              {epic.stories.map((story) => (
                <div key={story.id} className="rounded-xl border border-[#404752] bg-[#131313] p-4">
                  <h3 className="text-xl font-semibold text-[#eef2f8]">{story.id}: {story.title}</h3>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {story.tasks.map((task) => (
                      <div key={task.id} className="rounded-xl border border-[#404752] bg-[#0e0e0e] p-4">
                        <p className="font-semibold text-[#d7dce6]">{task.id}: {task.title}</p>
                        <p className="text-sm text-[#aeb7c6] ui-mono">{task.owner} · {task.estimate_hours}h</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (tab === "Repo") {
    return (
      <Card title="Repo Scaffold Preview">
        <div className="grid gap-3 md:grid-cols-2">
          {result.repo_structure.map((node) => (
            <div key={node.path} className="rounded-xl border border-[#404752] bg-[#131313] p-4">
              <code className="ui-mono text-[#a3c9ff]">{node.path}</code>
              <p className="mt-2 text-sm text-[#aeb7c6]">{node.purpose}</p>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card title="Execution Workflow">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {executionWorkflow.map((item) => (
          <div key={item.agent} className="rounded-xl border border-[#404752] bg-[#131313] p-4">
            <h3 className="text-2xl font-semibold text-[#eef2f8]">{item.agent}</h3>
            <ul className="mt-3 space-y-2">
              {item.items.map((entry) => (
                <li key={entry} className="text-sm text-[#aeb7c6] ui-mono">- {entry}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}

function formatArchitectureSectionTitle(section: keyof Architecture): string {
  if (section === "ai_layer") {
    return "AI Layer";
  }
  return section.replace("_", " ");
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#404752] bg-[#201f1f]/70 p-4 sm:p-5">
      <h2 className="mb-4 text-2xl font-semibold capitalize tracking-tight text-[#eef2f8]">{title}</h2>
      {children}
    </div>
  );
}

function TagList({ items }: { items: string[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className="rounded-full border border-[#404752] bg-[#0e0e0e] px-3 py-1 text-xs text-[#c0c7d3] ui-mono">
          {item}
        </span>
      ))}
    </div>
  );
}

function buildMarkdown(kind: "brief" | "architecture" | "sprint" | "repo", result: SprintResponse, idea: string): string {
  if (kind === "brief") {
    return `# Product Brief\n\n## Idea\n${idea}\n\n## Product Summary\n${result.product_summary}\n\n## Personas\n${result.personas
      .map((persona) => `- **${persona.name}** (${persona.segment}): ${persona.needs.join(", ")}`)
      .join("\n")}\n\n## MVP Features\n${result.mvp_features
      .map((feature) => `- **${feature.name}** [${feature.priority}]\\n  - ${feature.description}`)
      .join("\n")}`;
  }

  if (kind === "architecture") {
    return `# Technical Architecture\n\n## Frontend\n${toList(result.architecture.frontend)}\n\n## Backend\n${toList(
      result.architecture.backend,
    )}\n\n## Database\n${toList(result.architecture.database)}\n\n## AI Layer\n${toList(
      result.architecture.ai_layer,
    )}\n\n## Infra\n${toList(result.architecture.infra)}\n\n## APIs\n${result.apis
      .map((api) => `- **${api.method} ${api.path}**: ${api.purpose}`)
      .join("\n")}`;
  }

  if (kind === "sprint") {
    return `# Sprint Backlog\n\n${result.sprint_backlog.map((epic) => epicToMarkdown(epic)).join("\n\n")}`;
  }

  return `# Repo Scaffold\n\n${result.repo_structure.map((node) => `- \`${node.path}\`: ${node.purpose}`).join("\n")}`;
}

function toList(items: string[]): string {
  return items.map((item) => `- ${item}`).join("\n");
}

function epicToMarkdown(epic: Epic): string {
  return `## ${epic.id}: ${epic.title}\n${epic.stories
    .map(
      (story) =>
        `- **${story.id}: ${story.title}**\n${story.tasks
          .map((task) => `  - ${task.id}: ${task.title} (${task.owner}, ${task.estimate_hours}h)`)
          .join("\n")}`,
    )
    .join("\n")}`;
}
