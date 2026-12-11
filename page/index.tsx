// Focus Notes: a global widget that shows what ctx.sdk.focus reports (ids only).
import { useEffect, useState } from "react";
import { defineApplet, defineViews, type AppletCtx } from "@rightplace/applet-sdk/v2";

const APPLET_ID = "@the-watchmaker/focus-notes";
type Snap = Record<string, string | null>;

function Panel({ ctx }: { ctx: AppletCtx }) {
  const [snap, setSnap] = useState<Snap | null>(null);
  const [changes, setChanges] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const focus = (ctx.sdk as unknown as { focus?: { current(): Promise<Snap>; onChange(h: (s: Snap) => void): () => void } }).focus;
    if (!focus) { setError("ctx.sdk.focus is missing"); return; }
    focus.current().then(setSnap).catch((e) => setError(String(e)));
    try {
      return focus.onChange((s) => { setSnap(s); setChanges((n) => n + 1); });
    } catch (e) { setError(String(e)); }
  }, [ctx]);
  const keys = ["projectId", "workspaceId", "appletId", "resourceType", "resourceId"];
  return (
    <div className="focus-notes-panel" style={{ padding: 12 }}>
      <h3 style={{ marginBottom: 8 }}>Focus</h3>
      {error && <p className="focus-notes-panel__error" style={{ color: "red" }}>{error}</p>}
      <dl className="focus-notes-panel__list">
        {keys.map((k) => (
          <div key={k} className="focus-notes-panel__row" data-rp-id={k} data-rp-type="local.focus-notes.field" data-rp-label={`${k}=${snap?.[k] ?? "null"}`}>
            <dt style={{ opacity: 0.7 }}>{k}</dt>
            <dd className={`focus-notes-panel__value focus-notes-panel__value--${k}`}>{snap ? String(snap[k] ?? "null") : "…"}</dd>
          </div>
        ))}
      </dl>
      <p className="focus-notes-panel__changes" style={{ opacity: 0.7 }}>changes: {changes}</p>
      <p className="focus-notes-panel__keys" style={{ opacity: 0.7 }}>fields: {snap ? Object.keys(snap).sort().join(",") : "…"}</p>
    </div>
  );
}

export const { mount } = defineApplet({
  id: APPLET_ID,
  bundleId: APPLET_ID,
  resourceTypes: [],
  render: defineViews({
    main: ({ ctx }) => <Panel ctx={ctx} />,
    panels: { "focus-notes": ({ ctx }) => <Panel ctx={ctx} /> },
  }),
});
