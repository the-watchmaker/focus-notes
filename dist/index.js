// Focus Notes check widget: shows what ctx.sdk.focus reports (ids only). Plain DOM, no build step.
const KEYS = ["projectId", "workspaceId", "appletId", "resourceType", "resourceId"];

export function mount(container, ctx) {
  const root = document.createElement("div");
  root.className = "focus-notes-panel";
  root.style.padding = "12px";
  container.appendChild(root);
  let snap = null;
  let changes = 0;
  let error = null;
  const render = () => {
    root.innerHTML = "";
    const h = document.createElement("h3");
    h.textContent = "Focus (" + (ctx.tabPath || "main") + ")";
    root.appendChild(h);
    if (error) {
      const p = document.createElement("p");
      p.className = "focus-notes-panel__error";
      p.setAttribute("data-rp-id", "error");
      p.setAttribute("data-rp-type", "local.focus-notes.meta");
      p.setAttribute("data-rp-label", "error=" + error);
      p.textContent = error;
      root.appendChild(p);
    }
    for (const k of KEYS) {
      const row = document.createElement("div");
      row.className = "focus-notes-panel__row";
      const v = snap ? String(snap[k] ?? "null") : "...";
      row.setAttribute("data-rp-id", k);
      row.setAttribute("data-rp-type", "local.focus-notes.field");
      row.setAttribute("data-rp-label", k + "=" + v);
      row.textContent = k + ": " + v;
      root.appendChild(row);
    }
    const c = document.createElement("p");
    c.className = "focus-notes-panel__changes";
    c.setAttribute("data-rp-id", "changes");
    c.setAttribute("data-rp-type", "local.focus-notes.meta");
    c.setAttribute("data-rp-label", "changes=" + changes + " fields=" + (snap ? Object.keys(snap).sort().join(",") : ""));
    c.textContent = "changes: " + changes + " | fields: " + (snap ? Object.keys(snap).sort().join(",") : "...");
    root.appendChild(c);
  };
  render();
  const focus = ctx && ctx.sdk && ctx.sdk.focus;
  let off = null;
  if (!focus) {
    error = "ctx.sdk.focus is missing";
    render();
  } else {
    focus.current().then((s) => { snap = s; render(); }).catch((e) => { error = "current: " + String(e && e.message || e); render(); });
    try {
      off = focus.onChange((s) => { snap = s; changes += 1; render(); });
    } catch (e) {
      error = "onChange: " + String(e && e.message || e);
      render();
    }
  }
  return { unmount: () => { if (off) off(); root.remove(); } };
}
