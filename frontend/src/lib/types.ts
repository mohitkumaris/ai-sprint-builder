export type Persona = {
  name: string;
  segment: string;
  needs: string[];
};

export type MvpFeature = {
  name: string;
  description: string;
  priority: "must-have" | "should-have" | "could-have";
};

export type Architecture = {
  frontend: string[];
  backend: string[];
  database: string[];
  ai_layer: string[];
  infra: string[];
};

export type ApiEndpoint = {
  method: string;
  path: string;
  purpose: string;
};

export type BacklogTask = {
  id: string;
  title: string;
  owner: string;
  estimate_hours: number;
};

export type Story = {
  id: string;
  title: string;
  tasks: BacklogTask[];
};

export type Epic = {
  id: string;
  title: string;
  stories: Story[];
};

export type RepoNode = {
  path: string;
  purpose: string;
};

export type TimelineItem = {
  day: string;
  agent: string;
  focus: string;
  deliverable: string;
};

export type SprintResponse = {
  product_summary: string;
  personas: Persona[];
  mvp_features: MvpFeature[];
  architecture: Architecture;
  apis: ApiEndpoint[];
  sprint_backlog: Epic[];
  repo_structure: RepoNode[];
  execution_timeline: TimelineItem[];
  source: "openai" | "azure" | "demo";
};

export type HealthResponse = {
  status: "ok";
  service: string;
  provider: "openai" | "azure" | "demo";
  mode: "live" | "fallback";
  key_configured: boolean;
  model_or_deployment: string;
};
