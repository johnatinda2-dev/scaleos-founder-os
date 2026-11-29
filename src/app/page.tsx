import { productIdentity, productModules } from "@/lib/product";

const priorities = [
  { label: "Objectives", value: "Not configured", detail: "Create your first company objective" },
  { label: "Open decisions", value: "No records yet", detail: "Decisions will appear here" },
  { label: "Active risks", value: "No records yet", detail: "Track risks and mitigation owners" },
];

export default function HomePage() {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Founder OS home">
          <span className="brand-mark">S</span>
          <span><strong>ScaleOS</strong><small>FOUNDER OS</small></span>
        </a>
        <div className="workspace-switcher">
          <span className="workspace-avatar">W</span>
          <span><strong>My workspace</strong><small>Standalone mode</small></span>
          <span className="chevron">⌄</span>
        </div>
        <p className="nav-heading">WORKSPACE</p>
        <nav aria-label="Main navigation">
          <a className="nav-link active" href="/"><span>⌂</span> Overview</a>
          {productModules.slice(1).map((item) => (
            <div className="nav-link disabled" key={item.name} aria-disabled="true" title="Planned for a later implementation stage">
              <span aria-hidden="true">{iconFor(item.name)}</span>
              {item.name}
              <small>Later</small>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="standalone-note"><span className="status-dot" /> Independent product<br /><small>No other ScaleOS product required</small></div>
          <div className="profile"><span className="profile-avatar">F</span><span><strong>Founder account</strong><small>Workspace owner</small></span></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Overview</div>
          <div className="topbar-right"><span className="environment-pill">Foundation preview</span><button className="avatar-button" aria-label="Account menu">F</button></div>
        </header>
        <div className="content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">COMPANY OPERATING SYSTEM</p>
              <h1>Good morning.</h1>
              <p className="subheading">A clear view of what matters, what is moving and what needs your attention.</p>
            </div>
            <div className="date-chip">Your workspace <span>•</span> Standalone</div>
          </section>

          <section className="hero-card">
            <div className="hero-copy">
              <span className="hero-kicker">YOUR OPERATING SYSTEM</span>
              <h2>{productIdentity.tagline}</h2>
              <p>{productIdentity.description}</p>
              <div className="hero-foot"><span className="live-dot" /> Your workspace foundation is ready to configure</div>
            </div>
            <div className="hero-orbit" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core">S</div><span className="orbit-node node-one" /><span className="orbit-node node-two" /><span className="orbit-node node-three" /></div>
          </section>

          <div className="section-heading"><div><p className="eyebrow">OPERATING PICTURE</p><h2>Company at a glance</h2></div><span className="muted-label">No live records yet</span></div>
          <section className="metric-grid" aria-label="Company summary">
            {priorities.map((item) => <article className="metric-card" key={item.label}><p>{item.label}</p><strong>{item.value}</strong><small>{item.detail}</small></article>)}
          </section>

          <div className="section-heading modules-heading"><div><p className="eyebrow">YOUR SYSTEMS</p><h2>Company operating modules</h2></div><span className="muted-label">Built in stages</span></div>
          <section className="module-grid">
            {productModules.map((item, index) => <article className={item.status === "foundation" ? "module-card module-ready" : "module-card"} key={item.name}>
              <div className="module-top"><span className="module-icon">{moduleSymbol(index)}</span><span className={item.status === "foundation" ? "module-status ready" : "module-status"}>{item.status === "foundation" ? "Foundation" : "Planned"}</span></div>
              <h3>{item.name}</h3><p>{item.description}</p>
            </article>)}
          </section>
          <footer className="page-footer"><span>ScaleOS · Founder OS</span><span>Build like a machine. Live like a human.</span></footer>
        </div>
      </section>
    </main>
  );
}

function iconFor(name: string) {
  if (name.includes("Strategy")) return "◎";
  if (name.includes("Execution")) return "↗";
  if (name.includes("Decisions")) return "◇";
  if (name.includes("Risks")) return "△";
  if (name.includes("reviews")) return "◷";
  if (name.includes("scorecard")) return "▥";
  if (name.includes("access")) return "♙";
  return "≡";
}

function moduleSymbol(index: number) {
  return ["⌂", "◎", "↗", "◇", "△", "◷", "▥", "♙", "≡"][index] ?? "•";
}
