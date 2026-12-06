"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Download, Eye, FilePlus2,
  ImagePlus, Layers3, LayoutTemplate, Plus, Settings2, Sparkles, Type,
  WandSparkles, Copy, Trash2, AlignLeft, AlignCenter, AlignRight
} from "lucide-react";

type TextLayer = {
  id: string; name: string; content: string; font: string; size: number;
  color: string; weight: number; lineHeight: number; letterSpacing: number;
  align: "left" | "center" | "right"; opacity: number;
};
type PageItem = { id: number; label: string; image: string; kind: string; layers: TextLayer[] };

const makeLayer = (id: string, name: string, content: string, size: number, font: string, color: string): TextLayer => ({
  id, name, content, size, font, color, weight: 500, lineHeight: 1.05,
  letterSpacing: -0.03, align: "left", opacity: 1
});
const initialPages: PageItem[] = [
  { id: 1, label: "Cover", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&q=90", kind: "cover", layers: [
    makeLayer("cover-title", "Headline", "THE ART OF\nBEING YOU", 54, "Playfair Display", "#f7f1e9"),
    makeLayer("cover-subtitle", "Supporting text", "A little collection of everything that makes you, you.", 13, "DM Sans", "#eee4d8")
  ]},
  { id: 2, label: "The story", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1000&q=90", kind: "story", layers: [
    makeLayer("story-title", "Headline", "A story worth\ntelling.", 54, "Playfair Display", "#f7f1e9"),
    makeLayer("story-subtitle", "Supporting text", "Some people make ordinary days feel like the best pages of a book.", 13, "DM Sans", "#eee4d8")
  ]},
  { id: 3, label: "In focus", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1000&q=90", kind: "feature", layers: [
    makeLayer("focus-title", "Headline", "IN HER\nOWN FRAME", 54, "Playfair Display", "#f7f1e9"),
    makeLayer("focus-subtitle", "Supporting text", "The little details. The big dreams. The things words can't quite hold.", 13, "DM Sans", "#eee4d8")
  ]},
  { id: 4, label: "A note", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000&q=90", kind: "note", layers: [
    makeLayer("note-title", "Headline", "A note from\nthe heart.", 54, "Playfair Display", "#f7f1e9"),
    makeLayer("note-subtitle", "Supporting text", "For all the moments still waiting to become memories.", 13, "DM Sans", "#eee4d8")
  ]}
];

const fontOptions = ["Playfair Display", "DM Sans", "Cormorant Garamond", "Bodoni Moda", "Georgia", "Arial"];
const borderOptions = ["None", "Fine line", "Double line", "Inset frame", "Soft corners"];

export default function Home() {
  const [pages, setPages] = useState(initialPages);
  const [active, setActive] = useState(0);
  const [selectedId, setSelectedId] = useState("cover-title");
  const [accent, setAccent] = useState("#d5a77c");
  const [border, setBorder] = useState("Fine line");
  const [showSettings, setShowSettings] = useState(true);
  const page = pages[active];
  const selected = page.layers.find(layer => layer.id === selectedId) ?? page.layers[0];

  const updateLayer = (id: string, patch: Partial<TextLayer>) => {
    setPages(old => old.map((p, i) => i === active ? {
      ...p, layers: p.layers.map(layer => layer.id === id ? { ...layer, ...patch } : layer)
    } : p));
  };
  const updateSelected = (patch: Partial<TextLayer>) => selected && updateLayer(selected.id, patch);
  const addText = () => {
    const id = "text-" + Date.now();
    const layer = makeLayer(id, "New text", "Your words here", 24, "Cormorant Garamond", "#f7f1e9");
    setPages(old => old.map((p, i) => i === active ? { ...p, layers: [...p.layers, layer] } : p));
    setSelectedId(id);
  };
  const duplicateLayer = () => {
    if (!selected) return;
    const id = "text-" + Date.now();
    const copy = { ...selected, id, name: selected.name + " copy" };
    setPages(old => old.map((p, i) => i === active ? { ...p, layers: [...p.layers, copy] } : p));
    setSelectedId(id);
  };
  const deleteLayer = () => {
    if (!selected || page.layers.length <= 1) return;
    const next = page.layers.filter(layer => layer.id !== selected.id);
    setPages(old => old.map((p, i) => i === active ? { ...p, layers: next } : p));
    setSelectedId(next[0].id);
  };
  const addPage = () => {
    const id = Date.now();
    const next: PageItem = { id, label: "New page", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&q=90", kind: "story", layers: [
      makeLayer("page-" + id + "-title", "Headline", "A new chapter", 48, "Playfair Display", "#f7f1e9"),
      makeLayer("page-" + id + "-subtitle", "Supporting text", "Add your words here.", 13, "DM Sans", "#eee4d8")
    ]};
    setPages(old => [...old, next]);
    setActive(pages.length);
    setSelectedId("page-" + id + "-title");
  };
  const borderClass = border === "None" ? "border-none" : border === "Double line" ? "border-double" : border === "Inset frame" ? "border-inset" : border === "Soft corners" ? "border-soft" : "border-fine";
  const previewStyle = useMemo(() => ({ "--accent": accent }) as React.CSSProperties, [accent]);

  return (
    <main className="studio-shell" style={previewStyle}>
      <header className="topbar">
        <div className="brand-lockup"><div className="brand-mark">e.</div><div><strong>eizora</strong><span>MAGAZINE STUDIO</span></div></div>
        <div className="top-center"><span className="save-dot" /> Local workspace <span className="top-divider" /> <span className="project-name">Untitled magazine <ChevronDown size={13}/></span></div>
        <div className="top-actions"><button className="icon-button" aria-label="Preview"><Eye size={17}/></button><button className="share-button" title="Export will be available in a later milestone"><Download size={15}/> Export</button><button className="profile">M</button></div>
      </header>

      <div className="workspace">
        <aside className="left-rail">
          <button className="rail-item active"><Layers3 size={18}/><span>Pages</span></button>
          <button className="rail-item" onClick={addText}><Type size={18}/><span>Add text</span></button>
          <button className="rail-item" title="Image tools are coming next"><ImagePlus size={18}/><span>Media</span></button>
          <div className="rail-bottom"><button className="rail-item"><Settings2 size={18}/><span>Project</span></button></div>
        </aside>

        <section className="pages-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR PUBLICATION</span><h2>Pages <span>{pages.length}</span></h2></div><button className="small-add" onClick={addPage}><Plus size={15}/></button></div>
          <div className="page-list">{pages.map((p, i) => <button key={p.id} onClick={() => { setActive(i); setSelectedId(p.layers[0]?.id ?? ""); }} className={"page-thumb " + (active === i ? "selected" : "")}><div className="thumb-image" style={{ backgroundImage: "url(" + p.image + ")" }}><span>{String(i + 1).padStart(2, "0")}</span></div><div className="thumb-label"><span>{p.label}</span><small>{i === 0 ? "Front cover" : "Editorial page"}</small></div></button>)}</div>
          <button className="add-page" onClick={addPage}><FilePlus2 size={16}/> Add a page</button>
          <div className="panel-foot"><span>PERSONAL EDITION</span><span>{String(pages.length).padStart(2,"0")} PAGES</span></div>
        </section>

        <section className="canvas-area">
          <div className="canvas-toolbar"><div className="crumb">Magazine <ArrowRight size={12}/> <strong>{page.label}</strong></div><div className="canvas-tools"><span>Fit</span><i/><button onClick={() => setActive(Math.max(0, active - 1))}><ArrowLeft size={15}/></button><span>{active + 1} / {pages.length}</span><button onClick={() => setActive((active + 1) % pages.length)}><ArrowRight size={15}/></button></div></div>
          <div className="page-stage">
            <div className={"magazine-page " + borderClass} style={{ backgroundImage: "linear-gradient(180deg, rgba(13,13,13,.04) 10%, rgba(13,13,13,.12) 35%, rgba(13,13,13,.84) 100%), url(" + page.image + ")" }}>
              <div className="page-topline"><span>THE PERSONAL EDITION</span><span>VOL. 01 — 2026</span></div>
              <div className="cover-copy">
                <div className="cover-kicker" style={{ color: accent }}>A COLLECTION, JUST FOR YOU</div>
                {page.layers.map(layer => <textarea key={layer.id} aria-label={layer.name} className={"canvas-text-layer " + (selectedId === layer.id ? "text-selected" : "")} value={layer.content} onFocus={() => setSelectedId(layer.id)} onChange={e => updateLayer(layer.id, { content: e.target.value })} style={{ fontFamily: layer.font, fontSize: layer.size, color: layer.color, fontWeight: layer.weight, lineHeight: layer.lineHeight, letterSpacing: layer.letterSpacing + "em", textAlign: layer.align, opacity: layer.opacity }} />)}
                <div className="cover-rule" style={{ background: accent }} />
                <span className="cover-footer">ISSUE NO. 01 <b>✳</b> MADE WITH LOVE</span>
              </div>
              <div className="page-corner">E.</div>
            </div>
          </div>
          <div className="canvas-footer"><span><Sparkles size={13}/> Select a text layer to edit its individual style</span><span>PORTRAIT · 2:3</span></div>
        </section>

        <aside className={"inspector " + (!showSettings ? "collapsed" : "")}>
          <div className="inspector-head"><div><span className="eyebrow">DESIGN CONTROLS</span><h2>Fine-tune <span>✳</span></h2></div><button className="collapse-button" onClick={() => setShowSettings(!showSettings)}><ArrowRight size={15}/></button></div>
          {showSettings && selected && <div className="inspector-content">
            <div className="selected-layer"><div className="layer-icon"><Type size={15}/></div><div><strong>{selected.name}</strong><small>Independent text layer · Page {active + 1}</small></div><span className="layer-status">SELECTED</span></div>
            <div className="layer-actions"><button onClick={addText}><Plus size={13}/> Add</button><button onClick={duplicateLayer}><Copy size={13}/> Duplicate</button><button onClick={deleteLayer} disabled={page.layers.length <= 1}><Trash2 size={13}/> Delete</button></div>
            <div className="control-group"><div className="control-title"><label>CONTENT</label><span>EDIT THIS LAYER</span></div><textarea className="content-input" value={selected.content} onChange={e => updateSelected({ content: e.target.value })} rows={3}/></div>
            <div className="control-group"><div className="control-title"><label>TYPEFACE</label><span>PER LAYER</span></div><select value={selected.font} onChange={e => updateSelected({ font: e.target.value })}>{fontOptions.map(f => <option key={f}>{f}</option>)}</select></div>
            <div className="control-group"><div className="control-title"><label>FONT SIZE</label><b>{selected.size}px</b></div><input type="range" min="9" max="88" value={selected.size} onChange={e => updateSelected({ size: Number(e.target.value) })}/></div>
            <div className="control-group"><div className="control-title"><label>FONT WEIGHT</label><b>{selected.weight}</b></div><input type="range" min="300" max="800" step="100" value={selected.weight} onChange={e => updateSelected({ weight: Number(e.target.value) })}/></div>
            <div className="control-group"><div className="control-title"><label>LINE HEIGHT</label><b>{selected.lineHeight.toFixed(2)}</b></div><input type="range" min="0.8" max="2" step="0.05" value={selected.lineHeight} onChange={e => updateSelected({ lineHeight: Number(e.target.value) })}/></div>
            <div className="control-group"><div className="control-title"><label>LETTER SPACING</label><b>{selected.letterSpacing.toFixed(2)}em</b></div><input type="range" min="-0.08" max="0.2" step="0.01" value={selected.letterSpacing} onChange={e => updateSelected({ letterSpacing: Number(e.target.value) })}/></div>
            <div className="control-group"><div className="control-title"><label>ALIGNMENT</label></div><div className="align-options"><button className={selected.align === "left" ? "chosen" : ""} onClick={() => updateSelected({ align: "left" })}><AlignLeft size={15}/></button><button className={selected.align === "center" ? "chosen" : ""} onClick={() => updateSelected({ align: "center" })}><AlignCenter size={15}/></button><button className={selected.align === "right" ? "chosen" : ""} onClick={() => updateSelected({ align: "right" })}><AlignRight size={15}/></button></div></div>
            <div className="control-group"><div className="control-title"><label>TEXT COLOUR</label><span>PER LAYER</span></div><div className="color-row"><label className="color-picker"><input type="color" value={selected.color} onChange={e => updateSelected({ color: e.target.value })}/><span style={{ background: selected.color }}/></label><code>{selected.color}</code><div className="swatches">{["#f7f1e9","#191919","#d5a77c","#d8b5c1"].map(c => <button key={c} style={{ background: c }} onClick={() => updateSelected({ color: c })}/>)}</div></div></div>
            <div className="control-group"><div className="control-title"><label>OPACITY</label><b>{Math.round(selected.opacity * 100)}%</b></div><input type="range" min="0.1" max="1" step="0.05" value={selected.opacity} onChange={e => updateSelected({ opacity: Number(e.target.value) })}/></div>
            <div className="control-group"><div className="control-title"><label>PAGE FRAME</label><span>PAGE DECORATION</span></div><div className="border-options">{borderOptions.map(b => <button key={b} className={border === b ? "chosen" : ""} onClick={() => setBorder(b)}>{b}</button>)}</div></div>
            <div className="control-group"><div className="control-title"><label>ACCENT COLOUR</label><span>MAGAZINE DETAIL</span></div><div className="color-row"><label className="color-picker"><input type="color" value={accent} onChange={e => setAccent(e.target.value)}/><span style={{ background: accent }}/></label><code>{accent}</code></div></div>
            <div className="inspector-note"><WandSparkles size={15}/><p>Each text element carries its own typography, colour, alignment and spacing settings.</p></div>
          </div>}
        </aside>
      </div>
    </main>
  );
}
