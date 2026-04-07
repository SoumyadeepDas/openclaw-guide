import { useState } from "react";

const palette = {
  bg: "#0f0e0c",
  surface: "#1a1916",
  card: "#211f1b",
  border: "#2e2b24",
  accent: "#d4792a",
  accentLight: "#e8933f",
  teal: "#3ab8a8",
  muted: "#7a7060",
  text: "#e8e2d4",
  textDim: "#a89e88",
};

const springAnalogy = {
  "Agent Core": { spring: "@SpringBootApplication + main loop", icon: "⚙️" },
  "LLM Provider": { spring: "RestTemplate / WebClient (calling external API)", icon: "🔌" },
  "Channel Adapter": { spring: "@RestController / WebSocket handler", icon: "📡" },
  "Tool Registry": { spring: "@Service beans + @Component registry", icon: "🛠️" },
  "Memory & State": { spring: "JPA + Repository (database layer)", icon: "💾" },
  "Sandbox / Security": { spring: "Spring Security + @PreAuthorize", icon: "🔐" },
  "Scheduler": { spring: "@Scheduled + @EnableScheduling", icon: "⏰" },
  "Configuration": { spring: "application.properties + @ConfigurationProperties", icon: "📋" },
  "Gateway / API": { spring: "Spring Gateway / API Gateway", icon: "🌐" },
};

const modules = [
  {
    id: 1, name: "Agent Core", tag: "THE KERNEL", color: "#d4792a",
    desc: "The brain. Runs the AI reasoning loop — reads your message, thinks, decides whether to respond or use a tool.",
    springNote: "Think of it like your Spring Boot main application class — the entry point that orchestrates everything.",
    detail: "In Linux, the kernel is the core that manages all hardware. Similarly, Agent Core manages the entire conversation lifecycle: it holds the LLM call, tool dispatch, context assembly, and streaming response back to the user. OpenClaw uses a framework called Pi for this loop.",
  },
  {
    id: 2, name: "LLM Provider", tag: "DEVICE DRIVERS", color: "#3ab8a8",
    desc: "Abstraction layer over AI models: Claude, GPT-4, Gemini, Ollama, etc. Swap models without touching core code.",
    springNote: "Exactly like a Spring WebClient that calls external REST APIs — you configure the URL/key, it handles the HTTP.",
    detail: "OpenClaw supports 4+ providers with circuit breakers (fallback if one fails) and response caching. You configure which provider to use in openclaw.json and the Agent Core never knows the difference.",
  },
  {
    id: 3, name: "Channel Adapter", tag: "DISPLAY SERVER / TTY", color: "#6b8ed4",
    desc: "Connects 30+ messaging platforms: WhatsApp, Telegram, Slack, Discord, CLI, Web UI. Each is a plugin.",
    springNote: "Like a Spring @RestController — it receives incoming requests (messages) and sends responses. But instead of HTTP, the 'request' is a WhatsApp message.",
    detail: "Each channel implements 4 interfaces: ChannelMessagingAdapter (send/receive), ChannelSecurityAdapter (auth), ChannelSetupAdapter (account linking), and optionally ChannelGroupAdapter. This is the plugin contract.",
  },
  {
    id: 4, name: "Tool Registry", tag: "COREUTILS / PACKAGE MGR", color: "#a87dd4",
    desc: "Capabilities the agent can use: browser automation, bash execution, file operations, canvas drawing, cron jobs.",
    springNote: "Like your @Service and @Component beans. The agent calls tool names, the registry finds and executes the right implementation.",
    detail: "OpenClaw ships 48+ built-in tools and supports MCP (Model Context Protocol) servers as external tool providers. Tools are the bridge from 'text conversation' to 'real-world actions'.",
  },
  {
    id: 5, name: "Memory & State", tag: "FILESYSTEM", color: "#d4a72a",
    desc: "Persists conversation history, session data, and semantic vector search for long-term memory.",
    springNote: "Your JPA entities + repositories. Short-term = session (like HTTP session), long-term = vector DB (like a search index in your DB).",
    detail: "OpenClaw uses SQLite-vec for vector embeddings. This lets the agent say 'remember when we discussed X last week?' — it does semantic similarity search over past conversations.",
  },
  {
    id: 6, name: "Sandbox / Security", tag: "SELINUX / APPARMOR", color: "#d45a5a",
    desc: "Controls what the agent can access. Workspace restrictions, DM policies, pairing codes for device auth.",
    springNote: "Spring Security with role-based access. Each 'workspace' is a sandboxed environment where the agent can only see its assigned files.",
    detail: "Trust model: single trusted operator. Pairing codes authenticate new devices. DM policies control who can message the bot. exec approval mode can require human confirmation before running shell commands.",
  },
  {
    id: 7, name: "Scheduler", tag: "SYSTEMD / CRON", color: "#5ad47a",
    desc: "Cron jobs, heartbeat checks, scheduled routines. Lets the agent do things on a timer, not just on-demand.",
    springNote: "Exactly @Scheduled in Spring — define a cron expression, the agent runs that task automatically.",
    detail: "Example: 'every morning at 8am, check my emails and give me a summary'. The scheduler wakes the agent, runs the task, and sends the result to your configured channel.",
  },
  {
    id: 8, name: "Configuration", tag: "/ETC + DOTFILES", color: "#a8d45a",
    desc: "JSON5 config file with Zod validation, hot-reload (no restart needed), environment variable substitution.",
    springNote: "application.properties or application.yml with @ConfigurationProperties. Hot-reload is like Spring DevTools — changes apply immediately.",
    detail: "Config lives at ~/.openclaw/openclaw.json. The Gateway watches the file and applies changes live. Zod schema validation means misconfigured files are caught before they cause runtime errors.",
  },
  {
    id: 9, name: "Gateway / API", tag: "NETWORK STACK", color: "#5ab8d4",
    desc: "WebSocket server that is the single control plane: authenticates connections, routes messages, manages lifecycle.",
    springNote: "Spring API Gateway. All traffic (channels, web UI, companion apps, CLI) connects here first. It's the single front door.",
    detail: "Runs on port 18789. Issues bearer tokens for device auth. The Gateway instantiates agents, manages session lifecycle, routes inbound messages to the right agent, and serves the React web dashboard. It is the 'god object' that holds everything together.",
  },
];

const variants = [
  { name: "OpenClaw", lang: "TypeScript", size: "98MB / 5K files", locs: "~430K", channels: "30+", arch: "Monorepo, plugin system", color: "#d4792a" },
  { name: "NanoClaw", lang: "TypeScript", size: "20MB / 133 files", locs: "~2K", channels: "1 (WhatsApp)", arch: "Single process, container-per-agent", color: "#3ab8a8" },
  { name: "IronClaw", lang: "Rust", size: "11MB / 312 files", locs: "~14K", channels: "5 (CLI, HTTP, Signal...)", arch: "Single binary, trait-based", color: "#6b8ed4" },
  { name: "Nanobot", lang: "Python", size: "65MB / 75 files", locs: "~11K", channels: "10 (Telegram, Discord...)", arch: "Async message bus", color: "#a87dd4" },
  { name: "PicoClaw", lang: "Go", size: "25MB / 260 files", locs: "~49K", channels: "13 (Telegram, WeChat...)", arch: "Interface-based, message bus", color: "#5ad47a" },
];

const flowSteps = [
  { step: 1, label: "Message arrives", desc: "You send a message on WhatsApp/Telegram/Discord/etc.", icon: "💬", color: "#3ab8a8" },
  { step: 2, label: "Channel Adapter receives it", desc: "The channel plugin normalizes it into a standard message format", icon: "📡", color: "#6b8ed4" },
  { step: 3, label: "Gateway routes it", desc: "The Gateway decides which agent/session should handle this message", icon: "🌐", color: "#5ab8d4" },
  { step: 4, label: "Memory loaded", desc: "Agent loads conversation history + semantic memory for context", icon: "💾", color: "#d4a72a" },
  { step: 5, label: "Agent Core reasons", desc: "LLM call: should I respond directly or use a tool?", icon: "⚙️", color: "#d4792a" },
  { step: 6, label: "Tool executed (if needed)", desc: "Agent calls browser/bash/file tool. Real-world action happens.", icon: "🛠️", color: "#a87dd4" },
  { step: 7, label: "Response streamed back", desc: "Answer sent back through the same channel to you", icon: "✅", color: "#5ad47a" },
];

export default function App() {
  const [activeModule, setActiveModule] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [activeFlow, setActiveFlow] = useState(null);

  const tabs = [
    { id: "overview", label: "🗺️ Big Picture" },
    { id: "modules", label: "🧩 9 Modules" },
    { id: "flow", label: "🔄 Message Flow" },
    { id: "variants", label: "⚖️ Variants" },
    { id: "spring", label: "☕ Spring Analogy" },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: palette.bg, color: palette.text,
      fontFamily: "'Georgia', 'Times New Roman', serif",
      padding: "0 0 60px 0",
    }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, #1a1510 0%, #0f0e0c 50%, #13110e 100%)`,
        borderBottom: `1px solid ${palette.border}`,
        padding: "32px 24px 24px",
        textAlign: "center",
      }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: palette.accent, marginBottom: 8, fontFamily: "monospace" }}>
          ARCHITECTURE GUIDE
        </div>
        <h1 className="header-title" style={{ margin: 0, fontSize: 28, fontWeight: 700, color: palette.text, letterSpacing: -0.5 }}>
          OpenClaw, Explained
        </h1>
        <p style={{ margin: "10px auto 0", color: palette.textDim, fontSize: 13, maxWidth: 480 }}>
          A personal AI assistant gateway — for Java/Spring Boot developers
        </p>
        {/* Tabs */}
        <div className="tab-bar" style={{ display: "flex", gap: 4, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              padding: "7px 14px", borderRadius: 6, border: `1px solid ${activeTab === t.id ? palette.accent : palette.border}`,
              background: activeTab === t.id ? palette.accent : "transparent",
              color: activeTab === t.id ? "#fff" : palette.textDim,
              fontSize: 12, cursor: "pointer", fontFamily: "monospace", letterSpacing: 0.5,
              transition: "all 0.15s",
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 16px" }}>

        {/* BIG PICTURE */}
        {activeTab === "overview" && (
          <div style={{ paddingTop: 32 }}>
            <SectionHeader title="What Is OpenClaw?" sub="The 30-second explanation" />
            <CalloutBox color={palette.accent}>
              <strong>One sentence:</strong> OpenClaw is a personal AI assistant you self-host — it connects Claude/GPT to 30+ messaging apps (WhatsApp, Telegram, Slack…) and gives the AI real tools to take actions in the world.
            </CalloutBox>

            <p style={{ color: palette.textDim, lineHeight: 1.8, marginTop: 20, fontSize: 14 }}>
              🧑‍💻 <strong style={{ color: palette.text }}>Think of it like this from a Spring Boot perspective:</strong><br />
              You've built Spring Boot apps that expose REST endpoints. OpenClaw is similar, but instead of HTTP clients calling your API, <em>messaging apps</em> are your clients — and instead of your controller calling a DB, your controller calls an AI model.
            </p>

            <SectionHeader title="The Linux Kernel Analogy" sub="Why OpenClaw uses this comparison" />
            <p style={{ color: palette.textDim, fontSize: 13, lineHeight: 1.75, marginBottom: 16 }}>
              Just like Linux is composed of independent, swappable parts (kernel, init system, shell, display server...), OpenClaw is composed of 9 independent modules. You can swap the memory backend, the LLM provider, or the messaging channel without touching other code.
            </p>

            <div style={{
              background: palette.card, border: `1px solid ${palette.border}`,
              borderRadius: 12, padding: 20, marginBottom: 24,
            }}>
              <div style={{ fontSize: 11, fontFamily: "monospace", letterSpacing: 2, color: palette.accent, marginBottom: 14 }}>
                ARCHITECTURE LAYERS (bottom = foundation, top = user-facing)
              </div>
              {[
                { n: 9, name: "Gateway / API", note: "User-facing entry point", color: "#5ab8d4" },
                { n: 8, name: "Configuration", note: "Settings & identity", color: "#a8d45a" },
                { n: 7, name: "Scheduler", note: "Cron & heartbeat", color: "#5ad47a" },
                { n: "5+6", name: "Memory & State  /  Sandbox Security", note: "Persistence | Isolation", color: "#d4a72a" },
                { n: 4, name: "Tool Registry", note: "Capabilities & actions", color: "#a87dd4" },
                { n: 3, name: "Channel Adapters", note: "WhatsApp, Telegram, Discord, Slack...", color: "#6b8ed4" },
                { n: 2, name: "LLM Provider", note: "Claude, GPT, Gemini, Ollama...", color: "#3ab8a8" },
                { n: 1, name: "Agent Core", note: "THE KERNEL — LLM reasoning loop", color: "#d4792a", highlight: true },
              ].map((row, i) => (
                <div key={i} onClick={() => { setActiveTab("modules"); setActiveModule(modules.find(m => m.name === row.name || row.name.includes(m.name))); }}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 14px", marginBottom: 4, borderRadius: 8,
                    background: row.highlight ? `${row.color}18` : `${row.color}08`,
                    border: `1px solid ${row.highlight ? row.color + "60" : row.color + "25"}`,
                    cursor: "pointer", transition: "all 0.15s",
                  }}>
                  <span style={{ color: row.color, fontFamily: "monospace", fontSize: 12, minWidth: 22, fontWeight: 700 }}>{row.n}</span>
                  <span style={{ color: row.highlight ? row.color : palette.text, fontWeight: row.highlight ? 700 : 500, fontSize: 13 }}>{row.name}</span>
                  <span className="layer-note" style={{ color: palette.muted, fontSize: 12, marginLeft: "auto" }}>{row.note}</span>
                </div>
              ))}
              <p style={{ fontSize: 11, color: palette.muted, marginTop: 10, textAlign: "center", fontFamily: "monospace" }}>
                Click any row → Jump to module details
              </p>
            </div>

            <SectionHeader title="OpenClaw vs Your Spring Boot App" sub="A familiar mental model" />
            <div className="grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { spring: "HTTP client sends request", openclaw: "User sends WhatsApp/Telegram message" },
                { spring: "@RestController receives it", openclaw: "Channel Adapter receives it" },
                { spring: "Service layer processes it", openclaw: "Agent Core reasons about it" },
                { spring: "Calls external APIs", openclaw: "Calls LLM Provider (Claude/GPT)" },
                { spring: "Repository saves to DB", openclaw: "Memory module saves session" },
                { spring: "Returns JSON response", openclaw: "Sends text reply back to channel" },
              ].map((row, i) => (
                <div key={i} style={{
                  background: palette.card, border: `1px solid ${palette.border}`,
                  borderRadius: 8, padding: 12,
                }}>
                  <div style={{ fontSize: 11, color: palette.teal, fontFamily: "monospace", marginBottom: 4 }}>SPRING</div>
                  <div style={{ fontSize: 12, color: palette.text, marginBottom: 8 }}>{row.spring}</div>
                  <div style={{ fontSize: 11, color: palette.accent, fontFamily: "monospace", marginBottom: 4 }}>OPENCLAW</div>
                  <div style={{ fontSize: 12, color: palette.textDim }}>{row.openclaw}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODULES */}
        {activeTab === "modules" && (
          <div style={{ paddingTop: 32 }}>
            <SectionHeader title="The 9 Modules" sub="Click each to explore — with Spring Boot analogies" />
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
              {modules.map(m => {
                const isOpen = activeModule?.id === m.id;
                return (
                  <div key={m.id}
                    onClick={() => setActiveModule(isOpen ? null : m)}
                    style={{
                      background: isOpen ? `${m.color}18` : palette.card,
                      border: `1px solid ${isOpen ? m.color : palette.border}`,
                      borderRadius: 12, cursor: "pointer", transition: "all 0.2s",
                      overflow: "hidden",
                    }}>
                    {/* Always visible header row */}
                    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px" }}>
                      <span style={{ color: m.color, fontWeight: 700, fontSize: 22, fontFamily: "monospace", minWidth: 28 }}>{m.id}</span>
                      <span style={{ fontSize: 22 }}>{springAnalogy[m.name]?.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: palette.text }}>{m.name}</div>
                        <div style={{ fontSize: 10, color: m.color, fontFamily: "monospace", letterSpacing: 1, marginTop: 2 }}>{m.tag}</div>
                      </div>
                      <span style={{ color: palette.muted, fontSize: 13, display: "inline-block",
                        transition: "transform 0.2s", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
                    </div>

                    {/* Expanded content inside the card */}
                    {isOpen && (
                      <div className="fade-in" style={{ borderTop: `1px solid ${m.color}30`, padding: "16px 16px 20px 16px" }}>
                        <p style={{ color: palette.text, fontSize: 13, lineHeight: 1.75, marginBottom: 12 }}>{m.desc}</p>
                        <p style={{ color: palette.textDim, fontSize: 12, lineHeight: 1.75, marginBottom: 14 }}>{m.detail}</p>
                        <div style={{ background: palette.surface, borderRadius: 8, padding: 14, border: `1px solid ${palette.teal}30` }}>
                          <div style={{ fontSize: 10, color: palette.teal, fontFamily: "monospace", letterSpacing: 2, marginBottom: 6 }}>☕ SPRING BOOT ANALOGY</div>
                          <div style={{ fontSize: 13, color: palette.text }}>{m.springNote}</div>
                          <div style={{ fontSize: 12, color: palette.muted, marginTop: 6, fontFamily: "monospace" }}>≈ {springAnalogy[m.name]?.spring}</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FLOW */}
        {activeTab === "flow" && (
          <div style={{ paddingTop: 32 }}>
            <SectionHeader title="Message Flow" sub="What happens when you send a message to OpenClaw" />
            <p style={{ color: palette.textDim, fontSize: 13, marginBottom: 20, lineHeight: 1.75 }}>
              This is the equivalent of a Spring HTTP request-response cycle — but for a conversational AI agent.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {flowSteps.map((s, i) => (
                <div key={s.step}>
                  <div onClick={() => setActiveFlow(activeFlow === s.step ? null : s.step)}
                    style={{
                      background: activeFlow === s.step ? `${s.color}20` : palette.card,
                      border: `1px solid ${activeFlow === s.step ? s.color : palette.border}`,
                      borderRadius: 10, padding: "14px 16px", cursor: "pointer",
                      display: "flex", alignItems: "center", gap: 14,
                      transition: "all 0.15s",
                    }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: s.color, display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 14, fontWeight: 700, color: "#fff", flexShrink: 0,
                      fontFamily: "monospace",
                    }}>{s.step}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: palette.text }}>{s.icon} {s.label}</div>
                      <div style={{ fontSize: 12, color: palette.textDim, marginTop: 2 }}>{s.desc}</div>
                    </div>
                    <div style={{ color: palette.muted, fontSize: 12 }}>{activeFlow === s.step ? "▲" : "▼"}</div>
                  </div>

                  {activeFlow === s.step && (
                    <div className="flow-detail" style={{
                      background: palette.surface, border: `1px solid ${s.color}30`,
                      borderRadius: "0 0 10px 10px", padding: "14px 16px 14px 62px",
                      marginTop: -4,
                    }}>
                      {s.step === 1 && <DetailBlock color={s.color} spring="Like an HTTP request hitting your server" code={`// Spring equivalent:\n@PostMapping("/chat")\npublic ResponseEntity<?> chat(@RequestBody Message msg) { ... }\n\n// In OpenClaw: message comes via WhatsApp/Telegram channel plugin`} />}
                      {s.step === 2 && <DetailBlock color={s.color} spring="Like a Spring @RestController normalizing request body" code={`// Each channel implements:\ninterface ChannelMessagingAdapter {\n  receive(): NormalizedMessage\n  send(msg: NormalizedMessage): void\n}`} />}
                      {s.step === 3 && <DetailBlock color={s.color} spring="Like Spring API Gateway routing to the right microservice" code={`// Gateway checks: which agent handles this?\n// Based on: channel + accountId + binding config\n// Analogous to spring.cloud.gateway routes config`} />}
                      {s.step === 4 && <DetailBlock color={s.color} spring="Like loading user session + fetching from JPA repository" code={`// Short-term: session history (like HttpSession)\n// Long-term: semantic vector search\n// "What did we discuss about project X last week?"`} />}
                      {s.step === 5 && <DetailBlock color={s.color} spring="Your @Service calling an external AI API via WebClient" code={`// Pi agent loop:\n// 1. Build context (system prompt + history)\n// 2. Call LLM (Claude/GPT/etc)\n// 3. If model says "use tool" → go to step 6\n// 4. If model says "respond" → go to step 7`} />}
                      {s.step === 6 && <DetailBlock color={s.color} spring="Like @Async service method that does real work" code={`// Agent calls: browser.navigate("https://...")\n// Or: bash.exec("git status")\n// Or: file.read("report.pdf")\n// Result is fed back into the LLM context`} />}
                      {s.step === 7 && <DetailBlock color={s.color} spring="Like returning ResponseEntity from your controller" code={`// Response chunked and sent back through same channel\n// WhatsApp message → WhatsApp reply\n// Telegram message → Telegram reply\n// Streaming supported for long responses`} />}
                    </div>
                  )}

                  {i < flowSteps.length - 1 && (
                    <div style={{ textAlign: "center", color: palette.muted, fontSize: 16, margin: "2px 0" }}>↓</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VARIANTS */}
        {activeTab === "variants" && (
          <div style={{ paddingTop: 32 }}>
            <SectionHeader title="The 5 Variants" sub="Same 9 modules, different implementations" />
            <p style={{ color: palette.textDim, fontSize: 13, lineHeight: 1.75, marginBottom: 20 }}>
              Five teams independently built AI gateways. By studying where they drew module boundaries, the 9 fundamental modules were identified. Think of them like different Linux distros — same kernel concept, different packaging.
            </p>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr>
                    {["", "OpenClaw", "NanoClaw", "IronClaw", "Nanobot", "PicoClaw"].map((h, i) => (
                      <th key={i} style={{
                        padding: "10px 12px", textAlign: "left", background: palette.card,
                        border: `1px solid ${palette.border}`, color: i === 0 ? palette.muted : variants[i - 1]?.color || palette.text,
                        fontFamily: "monospace", fontSize: 11, letterSpacing: 1,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "Language", keys: ["lang"] },
                    { label: "Size", keys: ["size"] },
                    { label: "Lines of Code", keys: ["locs"] },
                    { label: "Channels", keys: ["channels"] },
                    { label: "Architecture", keys: ["arch"] },
                  ].map((row, i) => (
                    <tr key={i}>
                      <td style={{ padding: "10px 12px", border: `1px solid ${palette.border}`, color: palette.textDim, fontWeight: 600, background: palette.surface, fontFamily: "monospace", fontSize: 11 }}>{row.label}</td>
                      {variants.map((v, j) => (
                        <td key={j} style={{
                          padding: "10px 12px", border: `1px solid ${palette.border}`,
                          background: palette.card, color: palette.text, fontSize: 12,
                        }}>{v[row.keys[0]]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: 24 }}>
              <SectionHeader title="Key Insight" sub="Why this comparison matters" />
              <CalloutBox color={palette.teal}>
                <strong>OpenClaw is massive (430K LOC)</strong> — but IronClaw proves the same concept in 14K LOC (Rust, single binary). NanoClaw does it in 2K LOC. This tells you which parts are essential (Agent Core, LLM Provider, Channel Adapter) vs nice-to-have (full plugin system, web UI, native apps).
              </CalloutBox>

              <div className="grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
                {[
                  { name: "IronClaw (Rust)", note: "Best for: production, low resource usage, single binary deploy", color: "#6b8ed4" },
                  { name: "NanoClaw (TypeScript)", note: "Best for: learning the minimal viable architecture", color: "#3ab8a8" },
                  { name: "Nanobot (Python)", note: "Best for: data scientists, fast prototyping with Python ecosystem", color: "#a87dd4" },
                  { name: "PicoClaw (Go)", note: "Best for: microservices, Docker, clean interface contracts", color: "#5ad47a" },
                ].map((v, i) => (
                  <div key={i} style={{
                    background: palette.card, border: `1px solid ${v.color}40`,
                    borderRadius: 8, padding: 12,
                  }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: v.color, marginBottom: 4 }}>{v.name}</div>
                    <div style={{ fontSize: 12, color: palette.textDim }}>{v.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SPRING ANALOGY */}
        {activeTab === "spring" && (
          <div style={{ paddingTop: 32 }}>
            <SectionHeader title="The Full Spring Boot Map" sub="Every OpenClaw concept, translated" />
            <p style={{ color: palette.textDim, fontSize: 13, lineHeight: 1.75, marginBottom: 20 }}>
              If you understand Spring Boot, you already understand 80% of OpenClaw's architecture. Here's the complete translation.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { oc: "Gateway daemon (always-on process)", sp: "Spring Boot application running as a systemd service", icon: "🏗️" },
                { oc: "openclaw.json config", sp: "application.yml + @ConfigurationProperties", icon: "📋" },
                { oc: "Channel Plugin (WhatsApp/Telegram)", sp: "@RestController or WebSocketHandler", icon: "📡" },
                { oc: "ChannelMessagingAdapter interface", sp: "Spring's HttpMessageConverter interface", icon: "🔄" },
                { oc: "Agent Core (Pi framework)", sp: "Your main @Service with business logic", icon: "⚙️" },
                { oc: "LLM Provider abstraction", sp: "WebClient with different base URLs configured", icon: "🔌" },
                { oc: "Tool Registry", sp: "@Component map / ApplicationContext bean registry", icon: "🛠️" },
                { oc: "Vector DB memory (SQLite-vec)", sp: "Spring Data JPA + custom search queries", icon: "💾" },
                { oc: "Session management", sp: "Spring Session + HttpSession", icon: "🗂️" },
                { oc: "Workspace restriction (security sandbox)", sp: "Spring Security with workspace-scoped @PreAuthorize", icon: "🔐" },
                { oc: "Cron scheduler", sp: "@Scheduled(cron = \"0 8 * * *\")", icon: "⏰" },
                { oc: "Plugin system (hot-reload)", sp: "Spring's BeanDefinitionRegistry + hot-swap", icon: "🔥" },
                { oc: "PluginRegistry", sp: "ApplicationContext.getBeanNamesForType()", icon: "📦" },
                { oc: "WebSocket control plane (port 18789)", sp: "Spring WebSocket + @EnableWebSocket", icon: "🌐" },
                { oc: "DM policies (who can message bot)", sp: "Spring Security filterChain with IP/role rules", icon: "🚦" },
                { oc: "MCP servers (external tools)", sp: "External microservices called via FeignClient", icon: "🌍" },
              ].map((row, i) => (
                <div key={i} className="spring-row" style={{
                  display: "grid", gridTemplateColumns: "30px 1fr 1fr", gap: 10, alignItems: "center",
                  background: palette.card, border: `1px solid ${palette.border}`,
                  borderRadius: 8, padding: "10px 14px",
                }}>
                  <span style={{ fontSize: 16 }}>{row.icon}</span>
                  <div>
                    <div style={{ fontSize: 11, color: palette.accent, fontFamily: "monospace", marginBottom: 2 }}>OPENCLAW</div>
                    <div style={{ fontSize: 12, color: palette.text }}>{row.oc}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: palette.teal, fontFamily: "monospace", marginBottom: 2 }}>SPRING BOOT</div>
                    <div style={{ fontSize: 12, color: palette.textDim }}>{row.sp}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 24 }}>
              <CalloutBox color={palette.accent}>
                <strong>🎓 The big conceptual difference:</strong> In Spring Boot, the "client" is a browser or mobile app making HTTP calls. In OpenClaw, the "client" is a messaging platform (WhatsApp, Telegram) and the "user interface" is just a chat window. Everything else — service layer, DB, external API calls, scheduling — maps almost 1:1.
              </CalloutBox>
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <div style={{
        marginTop: 60, padding: "24px 16px",
        borderTop: `1px solid ${palette.border}`,
        textAlign: "center",
      }}>
        <div style={{ fontSize: 13, color: palette.textDim, fontFamily: "monospace", letterSpacing: 1 }}>
          Made with ❤️ by
        </div>
        <div style={{ fontSize: 17, color: palette.accent, fontWeight: 700, marginTop: 4, letterSpacing: 0.5 }}>
          Soumyadeep Das
        </div>
        <div style={{ fontSize: 12, color: palette.muted, marginTop: 4, fontFamily: "monospace" }}>
          (powered by ☕ coffee, Spring Boot & questionable life choices)
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        @media (max-width: 600px) {
          .grid-2col { grid-template-columns: 1fr !important; }
          .grid-3col { grid-template-columns: 1fr 1fr !important; }
          .spring-row { grid-template-columns: 30px 1fr !important; }
          .flow-detail { padding-left: 16px !important; }
          .header-title { font-size: 22px !important; }
          .tab-bar { gap: 4px !important; }
          .tab-bar button { padding: 6px 10px !important; font-size: 11px !important; }
          .layer-note { display: none !important; }
        }
      `}</style>
    </div>
  );
}

function SectionHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: 16, marginTop: 8 }}>
      <div style={{ fontSize: 10, color: palette.accent, fontFamily: "monospace", letterSpacing: 3, marginBottom: 4 }}>{sub?.toUpperCase()}</div>
      <h2 style={{ margin: 0, fontSize: 20, color: palette.text, fontWeight: 700 }}>{title}</h2>
    </div>
  );
}

function CalloutBox({ color, children }) {
  return (
    <div style={{
      background: `${color}12`, border: `1px solid ${color}40`,
      borderLeft: `3px solid ${color}`, borderRadius: 8,
      padding: "14px 16px", fontSize: 13, color: palette.text, lineHeight: 1.75,
      marginBottom: 16,
    }}>{children}</div>
  );
}

function DetailBlock({ color, spring, code }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: palette.teal, marginBottom: 8 }}>
        <strong>☕ Spring analogy:</strong> {spring}
      </div>
      <pre style={{
        background: palette.bg, border: `1px solid ${palette.border}`,
        borderRadius: 6, padding: 12, fontSize: 11, color: palette.textDim,
        fontFamily: "monospace", lineHeight: 1.6, margin: 0, overflowX: "auto",
        whiteSpace: "pre-wrap",
      }}>{code}</pre>
    </div>
  );
}
