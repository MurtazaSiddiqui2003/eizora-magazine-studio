"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, Download, Eye,
  FilePlus2, ImagePlus, Layers3, LayoutTemplate, Minus, Plus, Settings2,
  Sparkles, Type, Upload, WandSparkles
} from "lucide-react";

type PageItem = { id: number; label: string; title: string; subtitle: string; image: string; kind: string };
const initialPages: PageItem[] = [
  { id: 1, label: "Cover", title: "THE ART OF\nBEING YOU", subtitle: "A little collection of everything that makes you, you.", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&q=90", kind: "cover" },
  { id: 2, label: "The story", title: "A story worth\ntelling.", subtitle: "Some people make ordinary days feel like the best pages of a book.", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1000&q=90", kind: "story" },
  { id: 3, label: "In focus", title: "IN HER\nOWN FRAME", subtitle: "The little details. The big dreams. The things words can't quite hold.", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1000&q=90", kind: "feature" },
  { id: 4, label: "A note", title: "A note from\nthe heart.", subtitle: "For all the moments still waiting to become memories.", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000&q=90", kind: "note" }
];

const fontOptions = ["Playfair Display", "DM Sans", "Cormorant Garamond", "Bodoni Moda", "Georgia", "Arial"];
const borderOptions = ["None", "Fine line", "Double line", "Inset frame", "Soft corners"];

export default function Home() {
  const [pages, setPages] = useState(initialPages);
  const [active, setActive] = useState(0);
  const [selectedLine, setSelectedLine] = useState<"title" | "subtitle">("title");
  const [titleFont, setTitleFont] = useState("Playfair Display");
  const [bodyFont, setBodyFont] = useState("DM Sans");
  const [titleSize, setTitleSize] = useState(54);
  const [bodySize, setBodySize] = useState(13);
  const [titleColor, setTitleColor] = useState("#f7f1e9");
  const [bodyColor, setBodyColor] = useState("#eee4d8");
  const [accent, setAccent] = useState("#d5a77c");
  const [border, setBorder] = useState("Fine line");
  const [showSettings, setShowSettings] = useState(true);
  const page = pages[active];
  const currentText = selectedLine === "title" ? page.title : page.subtitle;

  const updatePage = (key: "title" | "subtitle", value: string) => {
    setPages(old => old.map((p, i) => i === active ? { ...p, [key]: value } : p));
  };

  const borderClass = border === "None" ? "border-none" : border === "Double line" ? "border-double" : border === "Inset frame" ? "border-inset" : border === "Soft corners" ? "border-soft" : "border-fine";

  const previewStyle = useMemo(() => ({
    "--accent": accent,
    "--title-color": titleColor,
    "--body-color": bodyColor,
    "--title-font": titleFont,
    "--body-font": bodyFont,
    "--title-size": titleSize + "px",
    "--body-size": bodySize + "px"
  }) as React.CSSProperties, [accent, titleColor, bodyColor, titleFont, bodyFont, titleSize, bodySize]);

  return (
    <main className="studio-shell" style={previewStyle}>
      <header className="topbar">
        <div className="brand-lockup"><div className="brand-mark">e.</div><div><strong>eizora</strong><span>MAGAZINE STUDIO</span></div></div>
        <div className="top-center"><span className="save-dot" /> All changes saved <span className="top-divider" /> <span className="project-name">Untitled magazine <ChevronDown size={13}/></span></div>
        <div className="top-actions"><button className="icon-button" aria-label="Preview"><Eye size={17}/></button><button className="share-button"><Download size={15}/> Export</button><button className="profile">M</button></div>
      </header>

      <div className="workspace">
        <aside className="left-rail">
          <button className="rail-item active"><Layers3 size={18}/><span>Pages</span></button>
          <button className="rail-item"><LayoutTemplate size={18}/><span>Layouts</span></button>
          <button className="rail-item"><ImagePlus size={18}/><span>Media</span></button>
          <button className="rail-item"><Type size={18}/><span>Text</span></button>
          <div className="rail-bottom"><button className="rail-item"><Settings2 size={18}/><span>Project</span></button></div>
        </aside>

        <section className="pages-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR PUBLICATION</span><h2>Pages <span>{pages.length}</span></h2></div><button className="small-add" onClick={() => { const next = { id: Date.now(), label: "New page", title: "A new chapter", subtitle: "Add your words here.", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000&q=90", kind: "story" }; setPages(p => [...p, next]); setActive(pages.length); }}><Plus size={15}/></button></div>
          <div className="page-list">{pages.map((p, i) => <button key={p.id} onClick={() => setActive(i)} className={"page-thumb " + (active === i ? "selected" : "")}><div className="thumb-image" style={{ backgroundImage: "url(" + p.image + ")" }}><span>{String(i + 1).padStart(2, "0")}</span></div><div className="thumb-label"><span>{p.label}</span><small>{i === 0 ? "Front cover" : "Editorial page"}</small></div></button>)}</div>
          <button className="add-page" onClick={() => { const next = { id: Date.now(), label: "New page", title: "A new chapter", subtitle: "Add your words here.", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&q=90", kind: "story" }; setPages(p => [...p, next]); setActive(pages.length); }}><FilePlus2 size={16}/> Add a page</button>
          <div className="panel-foot"><span>PERSONAL EDITION</span><span>04 PAGES</span></div>
        </section>

        <section className="canvas-area">
          <div className="canvas-toolbar"><div className="crumb">Magazine <ArrowRight size={12}/> <strong>{page.label}</strong></div><div className="canvas-tools"><button><Minus size={14}/></button><span>Fit</span><button><Plus size={14}/></button><i/><button><ArrowLeft size={15}/></button><span>{active + 1} / {pages.length}</span><button onClick={() => setActive((active + 1) % pages.length)}><ArrowRight size={15}/></button></div></div>
          <div className="page-stage">
            <div className={"magazine-page " + borderClass} style={{ backgroundImage: "linear-gradient(180deg, rgba(13,13,13,.04) 10%, rgba(13,13,13,.12) 35%, rgba(13,13,13,.84) 100%), url(" + page.image + ")" }}>
              <div className="page-topline"><span>THE PERSONAL EDITION</span><span>VOL. 01 — 2026</span></div>
              <div className="cover-copy">
                <div className="cover-kicker" style={{ color: accent }}>A COLLECTION, JUST FOR YOU</div>
                <textarea aria-label="Magazine headline" className={"editable-title " + (selectedLine === "title" ? "text-selected" : "")} value={page.title} onFocus={() => setSelectedLine("title")} onChange={e => updatePage("title", e.target.value)} style={{ fontFamily: titleFont, fontSize: titleSize, color: titleColor }} />
                <textarea aria-label="Magazine subtitle" className={"editable-subtitle " + (selectedLine === "subtitle" ? "text-selected" : "")} value={page.subtitle} onFocus={() => setSelectedLine("subtitle")} onChange={e => updatePage("subtitle", e.target.value)} style={{ fontFamily: bodyFont, fontSize: bodySize, color: bodyColor }} />
                <div className="cover-rule" style={{ background: accent }} />
                <span className="cover-footer">ISSUE NO. 01 <b>✳</b> MADE WITH LOVE</span>
              </div>
              <div className="page-corner">E.</div>
            </div>
          </div>
          <div className="canvas-footer"><span><Sparkles size={13}/> Select any text on the page to customise it</span><span>PORTRAIT · 2:3</span></div>
        </section>

        <aside className={"inspector " + (!showSettings ? "collapsed" : "")}>
          <div className="inspector-head"><div><span className="eyebrow">DESIGN CONTROLS</span><h2>Fine-tune <span>✳</span></h2></div><button className="collapse-button" onClick={() => setShowSettings(!showSettings)}><ArrowRight size={15}/></button></div>
          {showSettings && <div className="inspector-content">
            <div className="selected-layer"><div className="layer-icon"><Type size={15}/></div><div><strong>{selectedLine === "title" ? "Headline" : "Supporting text"}</strong><small>Text layer · Page {active + 1}</small></div><span className="layer-status">EDITING</span></div>
            <div className="control-group"><div className="control-title"><label>CONTENT</label><span>EDIT TEXT</span></div><textarea className="content-input" value={currentText} onChange={e => updatePage(selectedLine, e.target.value)} rows={selectedLine === "title" ? 3 : 2}/></div>
            <div className="control-group"><div className="control-title"><label>TYPEFACE</label><span>PER TEXT LAYER</span></div><select value={selectedLine === "title" ? titleFont : bodyFont} onChange={e => selectedLine === "title" ? setTitleFont(e.target.value) : setBodyFont(e.target.value)}>{fontOptions.map(f => <option key={f}>{f}</option>)}</select></div>
            <div className="control-group"><div className="control-title"><label>SIZE</label><b>{selectedLine === "title" ? titleSize : bodySize}px</b></div><input type="range" min={selectedLine === "title" ? 24 : 9} max={selectedLine === "title" ? 88 : 28} value={selectedLine === "title" ? titleSize : bodySize} onChange={e => selectedLine === "title" ? setTitleSize(Number(e.target.value)) : setBodySize(Number(e.target.value))}/></div>
            <div className="control-group"><div className="control-title"><label>TEXT COLOUR</label><span>CLICK TO CHANGE</span></div><div className="color-row"><label className="color-picker"><input type="color" value={selectedLine === "title" ? titleColor : bodyColor} onChange={e => selectedLine === "title" ? setTitleColor(e.target.value) : setBodyColor(e.target.value)}/><span style={{ background: selectedLine === "title" ? titleColor : bodyColor }}/></label><code>{selectedLine === "title" ? titleColor : bodyColor}</code><div className="swatches">{["#f7f1e9","#191919","#d5a77c","#d8b5c1"].map(c => <button key={c} style={{ background: c }} onClick={() => selectedLine === "title" ? setTitleColor(c) : setBodyColor(c)}/>)}</div></div></div>
            <div className="control-group"><div className="control-title"><label>PAGE FRAME</label><span>PAGE DECORATION</span></div><div className="border-options">{borderOptions.map(b => <button key={b} className={border === b ? "chosen" : ""} onClick={() => setBorder(b)}>{b}</button>)}</div></div>
            <div className="control-group"><div className="control-title"><label>ACCENT COLOUR</label><span>MAGAZINE DETAIL</span></div><div className="color-row"><label className="color-picker"><input type="color" value={accent} onChange={e => setAccent(e.target.value)}/><span style={{ background: accent }}/></label><code>{accent}</code></div></div>
            <div className="inspector-note"><WandSparkles size={15}/><p>Every text layer gets its own typeface, size and colour. Your design, your rules.</p></div>
          </div>}
        </aside>
      </div>
    </main>
  );
}