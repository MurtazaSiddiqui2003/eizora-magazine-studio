"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Download, Eye, FilePlus2,
  ImagePlus, Layers3, Plus, Settings2, Sparkles, Type, WandSparkles, Copy,
  Trash2, AlignLeft, AlignCenter, AlignRight, BringToFront, SendToBack, Upload,
  Move, Image as ImageIcon
} from "lucide-react";

type TextLayer = {
  id: string; name: string; content: string; font: string; size: number;
  color: string; weight: number; lineHeight: number; letterSpacing: number;
  align: "left" | "center" | "right"; opacity: number;
  x: number; y: number; width: number; height: number; rotation: number;
};
type ImageLayer = {
  id: string; name: string; src: string; x: number; y: number;
  width: number; height: number; zoom: number; cropX: number; cropY: number; brightness: number; contrast: number;
  saturation: number; opacity: number; radius: number; border: string;
  visible: boolean;
};
type PageBackground = { src: string; zoom: number; x: number; y: number; brightness: number; overlay: number };
type PageSplit = { enabled: boolean; direction: "vertical" | "horizontal"; ratio: number; gap: number; dividerColor: string };
type PageItem = { id: number; label: string; image: string; kind: string; background: PageBackground; split: PageSplit; layers: TextLayer[]; images: ImageLayer[] };
type Selection = { type: "text" | "image"; id: string };

const makeLayer = (id: string, name: string, content: string, size: number, font: string, color: string): TextLayer => ({
  id, name, content, size, font, color, weight: 500, lineHeight: 1.05,
  letterSpacing: -0.03, align: "left", opacity: 1, x: 8, y: size > 30 ? 50 : 75, width: 84, height: size > 30 ? 24 : 11, rotation: 0
});
const makePage = (id: number, label: string, image: string, kind: string, title: string, subtitle: string): PageItem => ({
  id, label, image, kind, background: { src: image, zoom: 100, x: 50, y: 28, brightness: 100, overlay: 24 }, split: { enabled: false, direction: "vertical", ratio: 50, gap: 8, dividerColor: "#f7f1e9" }, images: [], layers: [
    makeLayer(label.toLowerCase().replaceAll(" ", "-") + "-title", "Headline", title, 54, "Playfair Display", "#f7f1e9"),
    makeLayer(label.toLowerCase().replaceAll(" ", "-") + "-subtitle", "Supporting text", subtitle, 13, "DM Sans", "#eee4d8")
  ]
});
const initialPages: PageItem[] = [
  makePage(1, "Cover", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&q=90", "cover", "THE ART OF\nBEING YOU", "A little collection of everything that makes you, you."),
  makePage(2, "The story", "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1000&q=90", "story", "A story worth\ntelling.", "Some people make ordinary days feel like the best pages of a book."),
  makePage(3, "In focus", "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1000&q=90", "feature", "IN HER\nOWN FRAME", "The little details. The big dreams. The things words can't quite hold."),
  makePage(4, "A note", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000&q=90", "note", "A note from\nthe heart.", "For all the moments still waiting to become memories.")
];

const fontOptions = ["Playfair Display", "DM Sans", "Cormorant Garamond", "Bodoni Moda", "Georgia", "Arial"];
const borderOptions = ["None", "Fine line", "Double line", "Inset frame", "Soft corners"];

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char));


export default function Home() {
  const [pages, setPages] = useState(initialPages);
  const [active, setActive] = useState(0);
  const [selection, setSelection] = useState<Selection>({ type: "text", id: "cover-title" });
  const [accent, setAccent] = useState("#d5a77c");
  const [border, setBorder] = useState("Fine line");
  const [showSettings, setShowSettings] = useState(true);
  const [uploadError, setUploadError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const backgroundInput = useRef<HTMLInputElement>(null);
  const textPointerRef = useRef<{ id: string; mode: "drag" | "resize"; startX: number; startY: number; x: number; y: number; width: number; height: number } | null>(null);
  const pointerRef = useRef<{ id: string; mode: "drag" | "resize"; startX: number; startY: number; x: number; y: number; width: number; height: number } | null>(null);
  const page = pages[active];
  const selectedText = selection.type === "text" ? page.layers.find(layer => layer.id === selection.id) : undefined;
  const selectedImage = selection.type === "image" ? page.images.find(layer => layer.id === selection.id) : undefined;
  const selected = selectedText ?? page.layers[0];

  const updateText = (id: string, patch: Partial<TextLayer>) => setPages(old => old.map((p, i) => i === active ? { ...p, layers: p.layers.map(layer => layer.id === id ? { ...layer, ...patch } : layer) } : p));
  const updateImage = (id: string, patch: Partial<ImageLayer>) => setPages(old => old.map((p, i) => i === active ? { ...p, images: p.images.map(layer => layer.id === id ? { ...layer, ...patch } : layer) } : p));
  const updateBackground = (patch: Partial<PageBackground>) => setPages(old => old.map((p, i) => i === active ? { ...p, background: { ...p.background, ...patch } } : p));
  const updateSplit = (patch: Partial<PageSplit>) => setPages(old => old.map((p, i) => i === active ? { ...p, split: { ...p.split, ...patch } } : p));
  const updateSelectedText = (patch: Partial<TextLayer>) => selectedText && updateText(selectedText.id, patch);
  const updateSelectedImage = (patch: Partial<ImageLayer>) => selectedImage && updateImage(selectedImage.id, patch);

  const addText = () => {
    const id = "text-" + Date.now();
    const layer = makeLayer(id, "New text", "Your words here", 24, "Cormorant Garamond", "#f7f1e9");
    setPages(old => old.map((p, i) => i === active ? { ...p, layers: [...p.layers, layer] } : p));
    setSelection({ type: "text", id });
  };
  const addImage = (src: string, name: string) => {
    const id = "image-" + Date.now();
    const layer: ImageLayer = { id, name, src, x: 50, y: 48, width: 43, height: 30, zoom: 100, cropX: 50, cropY: 50, brightness: 100, contrast: 100, saturation: 100, opacity: 100, radius: 2, border: "none", visible: true };
    setPages(old => old.map((p, i) => i === active ? { ...p, images: [...p.images, layer] } : p));
    setSelection({ type: "image", id });
    setUploadError("");
  };
  const handleBackgroundUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setUploadError("Please choose an image file for the background."); return; }
    if (file.size > 8 * 1024 * 1024) { setUploadError("That image is over 8 MB. Please choose a smaller file."); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") { updateBackground({ src: reader.result, zoom: 100, x: 50, y: 50, brightness: 100 }); setUploadError(""); } };
    reader.onerror = () => setUploadError("This background image could not be read. Please try another file.");
    reader.readAsDataURL(file);
    event.target.value = "";
  };
  const restoreBackground = () => updateBackground({ src: page.image, zoom: 100, x: 50, y: 28, brightness: 100, overlay: 24 });
  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setUploadError("Please choose an image file."); return; }
    if (file.size > 8 * 1024 * 1024) { setUploadError("That image is over 8 MB. Please choose a smaller file."); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") addImage(reader.result, file.name.replace(/\.[^/.]+$/, "")); };
    reader.onerror = () => setUploadError("This image could not be read. Please try another file.");
    reader.readAsDataURL(file);
    event.target.value = "";
  };
  const duplicateSelected = () => {
    if (selectedImage) {
      const id = "image-" + Date.now();
      setPages(old => old.map((p, i) => i === active ? { ...p, images: [...p.images, { ...selectedImage, id, name: selectedImage.name + " copy", x: Math.min(90, selectedImage.x + 4), y: Math.min(90, selectedImage.y + 4) }] } : p));
      setSelection({ type: "image", id });
    } else if (selectedText) {
      const id = "text-" + Date.now();
      setPages(old => old.map((p, i) => i === active ? { ...p, layers: [...p.layers, { ...selectedText, id, name: selectedText.name + " copy" }] } : p));
      setSelection({ type: "text", id });
    }
  };
  const deleteSelected = () => {
    if (selectedImage) {
      setPages(old => old.map((p, i) => i === active ? { ...p, images: p.images.filter(layer => layer.id !== selectedImage.id) } : p));
      setSelection({ type: "text", id: page.layers[0]?.id ?? "" });
    } else if (selectedText && page.layers.length > 1) {
      const next = page.layers.filter(layer => layer.id !== selectedText.id);
      setPages(old => old.map((p, i) => i === active ? { ...p, layers: next } : p));
      setSelection({ type: "text", id: next[0].id });
    }
  };
  const moveImage = (direction: "up" | "down") => {
    if (!selectedImage) return;
    setPages(old => old.map((p, i) => {
      if (i !== active) return p;
      const at = p.images.findIndex(layer => layer.id === selectedImage.id);
      const to = direction === "up" ? Math.min(p.images.length - 1, at + 1) : Math.max(0, at - 1);
      if (at < 0 || at === to) return p;
      const images = [...p.images];
      [images[at], images[to]] = [images[to], images[at]];
      return { ...p, images };
    }));
  };
  const addPage = () => {
    const id = Date.now();
    const next = makePage(id, "New page", "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&q=90", "story", "A new chapter", "Add your words here.");
    setPages(old => [...old, next]);
    setActive(pages.length);
    const titleId = "new-page-" + id;
    next.layers[0] = { ...next.layers[0], id: titleId };
    setSelection({ type: "text", id: titleId });
  };
  const startImagePointer = (event: React.PointerEvent<HTMLElement>, layer: ImageLayer, mode: "drag" | "resize") => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerRef.current = { id: layer.id, mode, startX: event.clientX, startY: event.clientY, x: layer.x, y: layer.y, width: layer.width, height: layer.height };
    setSelection({ type: "image", id: layer.id });
  };
  const moveImagePointer = (event: React.PointerEvent<HTMLElement>) => {
    const start = pointerRef.current;
    if (!start) return;
    const pageRect = event.currentTarget.closest(".magazine-page")?.getBoundingClientRect();
    if (!pageRect) return;
    const dx = ((event.clientX - start.startX) / pageRect.width) * 100;
    const dy = ((event.clientY - start.startY) / pageRect.height) * 100;
    if (start.mode === "drag") {
      updateImage(start.id, { x: Math.max(0, Math.min(100 - start.width, start.x + dx)), y: Math.max(0, Math.min(100 - start.height, start.y + dy)) });
    } else {
      updateImage(start.id, { width: Math.max(10, Math.min(95, start.width + dx)), height: Math.max(8, Math.min(85, start.height + dy)) });
    }
  };
  const startTextPointer = (event: React.PointerEvent<HTMLElement>, layer: TextLayer, mode: "drag" | "resize") => {
    event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId);
    textPointerRef.current = { id: layer.id, mode, startX: event.clientX, startY: event.clientY, x: layer.x, y: layer.y, width: layer.width, height: layer.height };
    setSelection({ type: "text", id: layer.id });
  };
  const moveTextPointer = (event: React.PointerEvent<HTMLElement>) => {
    const start = textPointerRef.current; if (!start) return;
    const rect = event.currentTarget.closest(".magazine-page")?.getBoundingClientRect(); if (!rect) return;
    const dx = ((event.clientX - start.startX) / rect.width) * 100;
    const dy = ((event.clientY - start.startY) / rect.height) * 100;
    if (start.mode === "drag") updateText(start.id, { x: Math.max(0, Math.min(100 - start.width, start.x + dx)), y: Math.max(0, Math.min(100 - start.height, start.y + dy)) });
    else updateText(start.id, { width: Math.max(12, Math.min(96, start.width + dx)), height: Math.max(5, Math.min(60, start.height + dy)) });
  };
  const changePage = (index: number) => {
    const next = pages[index];
    setActive(index);
    setSelection(next.images.length ? { type: "image", id: next.images[0].id } : { type: "text", id: next.layers[0]?.id ?? "" });
  };

  const exportMagazine = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.alert("Please allow pop-ups for this site, then try Export again.");
      return;
    }
    const pagesHtml = pages.map((p, pageIndex) => {
      const borderStyle = border === "None" ? "" : border === "Double line"
        ? "outline:1px solid " + accent + ";outline-offset:4px;"
        : border === "Inset frame" ? "inset:23px;" : border === "Soft corners"
        ? "border-radius:12px;" : "";
      const borderMarkup = border === "None" ? "" : '<div class="page-frame" style="border:1px solid ' + escapeHtml(accent) + ';' + borderStyle + '"></div>';
      const splitMarkup = p.split.enabled
        ? '<div class="split ' + p.split.direction + '" style="--ratio:' + p.split.ratio + '%;--gap:' + p.split.gap + 'px;--divider:' + escapeHtml(p.split.dividerColor) + '"><div style="background-image:url(&quot;' + escapeHtml(p.images[0]?.visible ? p.images[0].src : p.background.src) + '&quot;)"></div><i></i><div style="background-image:url(&quot;' + escapeHtml(p.images[1]?.visible ? p.images[1].src : p.background.src) + '&quot;)"></div></div>'
        : "";
      const imagesMarkup = p.images.filter((layer,index) => layer.visible && !(p.split.enabled && index < 2)).map(layer =>
        '<div class="photo" style="left:' + layer.x + '%;top:' + layer.y + '%;width:' + layer.width + '%;height:' + layer.height + '%;opacity:' + layer.opacity / 100 + ';border-radius:' + layer.radius + 'px;border:' + (layer.border === "none" ? "0" : "1px solid " + escapeHtml(layer.border)) + ';filter:brightness(' + layer.brightness + '%) contrast(' + layer.contrast + '%) saturate(' + layer.saturation + '%)"><img src="' + escapeHtml(layer.src) + '" style="object-position:' + layer.cropX + '% ' + layer.cropY + '%;transform:scale(' + layer.zoom / 100 + ')"></div>'
      ).join("");
      const textMarkup = p.layers.map(layer =>
        '<div class="copy" style="left:' + layer.x + '%;top:' + layer.y + '%;width:' + layer.width + '%;height:' + layer.height + '%;transform:rotate(' + layer.rotation + 'deg);font-family:' + escapeHtml(layer.font) + ';font-size:' + layer.size + 'px;font-weight:' + layer.weight + ';line-height:' + layer.lineHeight + ';letter-spacing:' + layer.letterSpacing + 'em;text-align:' + layer.align + ';color:' + escapeHtml(layer.color) + ';opacity:' + layer.opacity + '">' + escapeHtml(layer.content).replace(/\n/g,"<br>") + '</div>'
      ).join("");
      return '<section class="print-page"><div class="background" style="background-image:url(&quot;' + escapeHtml(p.background.src) + '&quot;);background-position:' + p.background.x + '% ' + p.background.y + '%;transform:scale(' + p.background.zoom / 100 + ');filter:brightness(' + p.background.brightness + '%)"></div><div class="overlay" style="background:linear-gradient(180deg,rgba(13,13,13,' + p.background.overlay / 100 * .35 + '),rgba(13,13,13,' + Math.min(.95,p.background.overlay / 100 + .25) + '))"></div>' + splitMarkup + '<div class="topline"><span>THE PERSONAL EDITION</span><span>VOL. 01 — 2026</span></div>' + imagesMarkup + '<div class="cover-meta"><span style="color:' + escapeHtml(accent) + '">A COLLECTION, JUST FOR YOU</span><i style="background:' + escapeHtml(accent) + '"></i><small>ISSUE NO. 01　✳　MADE WITH LOVE</small></div>' + textMarkup + '<div class="corner">E.</div>' + borderMarkup + '</section>';
    }).join("");
    printWindow.document.open();
    printWindow.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Eizora Magazine</title><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500;600&family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}.print-page{position:relative;width:6in;height:9in;overflow:hidden;isolation:isolate;page-break-after:always;break-after:page;background:#26221d;color:#fff;padding:25px 27px}.print-page:last-child{page-break-after:auto;break-after:auto}.background,.overlay,.split{position:absolute;inset:0;pointer-events:none}.background{z-index:0;background-size:cover;background-repeat:no-repeat;transform-origin:center}.overlay{z-index:1}.split{z-index:2;display:grid;overflow:hidden}.split.vertical{grid-template-columns:minmax(0,var(--ratio)) var(--gap) minmax(0,1fr)}.split.horizontal{grid-template-rows:minmax(0,var(--ratio)) var(--gap) minmax(0,1fr)}.split>div{background-size:cover;background-position:center}.split i{background:var(--divider)}.topline{position:absolute;z-index:3;top:25px;left:27px;right:27px;display:flex;justify-content:space-between;font:7px 'DM Sans',sans-serif;letter-spacing:.17em;color:#fffa}.photo{position:absolute;z-index:4;overflow:hidden}.photo img{width:100%;height:100%;object-fit:cover}.copy{position:absolute;z-index:5;white-space:pre-wrap;overflow-wrap:anywhere}.cover-meta{position:absolute;z-index:3;left:32px;bottom:28px;font:700 8px 'DM Sans',sans-serif;letter-spacing:.2em}.cover-meta i{display:block;width:42px;height:1px;margin:13px 0}.cover-meta small{font-size:7px;color:#fffa}.corner{position:absolute;z-index:3;right:28px;bottom:25px;font:22px 'Cormorant Garamond',serif;color:#fffa}.page-frame{position:absolute;z-index:8;inset:13px;pointer-events:none}@page{size:6in 9in;margin:0}@media screen{body{background:#333;padding:24px}.print-page{margin:0 auto 24px;box-shadow:0 8px 30px #0005}}@media print{html,body{width:6in;margin:0}.print-page{margin:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body>' + pagesHtml + '<script>window.addEventListener("load",async()=>{try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;await Promise.all(Array.from(document.images).map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.onload=resolve;img.onerror=resolve})));setTimeout(()=>window.print(),350)}catch(e){window.print()}});</script></body></html>');
    printWindow.document.close();
  };

  const borderClass = border === "None" ? "border-none" : border === "Double line" ? "border-double" : border === "Inset frame" ? "border-inset" : border === "Soft corners" ? "border-soft" : "border-fine";
  const previewStyle = useMemo(() => ({ "--accent": accent }) as React.CSSProperties, [accent]);

  return (
    <main className="studio-shell" style={previewStyle}>
      <header className="topbar">
        <div className="brand-lockup"><div className="brand-mark">e.</div><div><strong>eizora</strong><span>MAGAZINE STUDIO</span></div></div>
        <div className="top-center"><span className="save-dot" /> Local workspace <span className="top-divider" /> <span className="project-name">Untitled magazine <ChevronDown size={13}/></span></div>
        <div className="top-actions"><button className="icon-button" aria-label="Preview"><Eye size={17}/></button><button className="share-button" onClick={exportMagazine} title="Export all pages as a PDF"><Download size={15}/> Export</button><button className="profile">M</button></div>
      </header>

      <div className="workspace">
        <aside className="left-rail">
          <button className="rail-item active"><Layers3 size={18}/><span>Pages</span></button>
          <button className="rail-item" onClick={addText}><Type size={18}/><span>Add text</span></button>
          <button className="rail-item" onClick={() => fileInput.current?.click()}><ImagePlus size={18}/><span>Upload</span></button>
          <input ref={fileInput} className="hidden-file-input" type="file" accept="image/*" onChange={handleUpload}/>
          <input ref={backgroundInput} className="hidden-file-input" type="file" accept="image/*" onChange={handleBackgroundUpload}/>
          <div className="rail-bottom"><span className="rail-item"><Settings2 size={18}/><span>Project</span></span></div>
        </aside>

        <section className="pages-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR PUBLICATION</span><h2>Pages <span>{pages.length}</span></h2></div><button className="small-add" onClick={addPage}><Plus size={15}/></button></div>
          <div className="page-list">{pages.map((p, i) => <button key={p.id} onClick={() => changePage(i)} className={"page-thumb " + (active === i ? "selected" : "")}><div className="thumb-image" style={{ backgroundImage: "url(" + p.background.src + ")" }}><span>{String(i + 1).padStart(2, "0")}</span></div><div className="thumb-label"><span>{p.label}</span><small>{i === 0 ? "Front cover" : "Editorial page"}</small></div></button>)}</div>
          <button className="add-page" onClick={addPage}><FilePlus2 size={16}/> Add a page</button>
          <div className="panel-foot"><span>PERSONAL EDITION</span><span>{String(pages.length).padStart(2,"0")} PAGES</span></div>
        </section>

        <section className="canvas-area">
          <div className="canvas-toolbar"><div className="crumb">Magazine <ArrowRight size={12}/> <strong>{page.label}</strong></div><div className="canvas-tools"><span>Fit</span><i/><button onClick={() => changePage(Math.max(0, active - 1))}><ArrowLeft size={15}/></button><span>{active + 1} / {pages.length}</span><button onClick={() => changePage((active + 1) % pages.length)}><ArrowRight size={15}/></button></div></div>
          <div className="page-stage">
            <div className={"magazine-page " + borderClass} style={{ backgroundColor: "#26221d" }}>
              <div className="page-background" style={{ backgroundImage: "url(" + page.background.src + ")", backgroundPosition: page.background.x + "% " + page.background.y + "%", transform: "scale(" + page.background.zoom / 100 + ")", filter: "brightness(" + page.background.brightness + "%)" }}/>
              <div className="page-background-overlay" style={{ background: "linear-gradient(180deg, rgba(13,13,13," + page.background.overlay / 100 * 0.35 + ") 0%, rgba(13,13,13," + page.background.overlay / 100 * 0.55 + ") 42%, rgba(13,13,13," + Math.min(0.95, page.background.overlay / 100 + 0.25) + ") 100%)" }}/>
              {page.split.enabled && <div className={"split-layout split-" + page.split.direction} style={{ "--split-ratio": page.split.ratio + "%", "--split-gap": page.split.gap + "px", "--split-divider": page.split.dividerColor } as React.CSSProperties}><div className="split-panel split-panel-one" style={{ backgroundImage: "url(" + (page.images[0]?.visible ? page.images[0].src : page.background.src) + ")" }}/><div className="split-divider"/><div className="split-panel split-panel-two" style={{ backgroundImage: "url(" + (page.images[1]?.visible ? page.images[1].src : page.background.src) + ")" }}/></div>}
              <div className="page-topline"><span>THE PERSONAL EDITION</span><span>VOL. 01 — 2026</span></div>
              {page.images.filter((layer, index) => !(page.split.enabled && index < 2)).map((layer, index) => layer.visible && <button type="button" key={layer.id} aria-label={"Select image " + layer.name} onPointerDown={e => startImagePointer(e, layer, "drag")} onPointerMove={moveImagePointer} onPointerUp={() => { pointerRef.current = null; }} onPointerCancel={() => { pointerRef.current = null; }} onClick={() => setSelection({ type: "image", id: layer.id })} className={"canvas-image-layer " + (selection.type === "image" && selection.id === layer.id ? "image-selected" : "")} style={{ left: layer.x + "%", top: layer.y + "%", width: layer.width + "%", height: layer.height + "%", opacity: layer.opacity / 100, zIndex: 3 + index, borderRadius: layer.radius + "px", border: layer.border === "none" ? "none" : "1px solid " + layer.border, filter: "brightness(" + layer.brightness + "%) contrast(" + layer.contrast + "%) saturate(" + layer.saturation + "%)" }}><img src={layer.src} alt={layer.name} draggable={false} style={{ transform: "scale(" + layer.zoom / 100 + ")", objectPosition: layer.cropX + "% " + layer.cropY + "%" }}/><span className="image-layer-tag"><ImageIcon size={10}/> {layer.name}</span>{selection.type === "image" && selection.id === layer.id && <span className="image-resize-handle" aria-label="Resize image" onPointerDown={e => startImagePointer(e, layer, "resize")} onPointerMove={moveImagePointer} onPointerUp={() => { pointerRef.current = null; }} onPointerCancel={() => { pointerRef.current = null; }}/>}</button>)}
              <div className="cover-copy">
                <div className="cover-kicker" style={{ color: accent }}>A COLLECTION, JUST FOR YOU</div>
                <div className="cover-rule" style={{ background: accent }} />
                <span className="cover-footer">ISSUE NO. 01 <b>✳</b> MADE WITH LOVE</span>
              </div>
              {page.layers.map(layer => <div key={layer.id} className={"text-layer-wrap " + (selection.type === "text" && selection.id === layer.id ? "text-wrap-selected" : "")} style={{ left: layer.x + "%", top: layer.y + "%", width: layer.width + "%", height: layer.height + "%", transform: "rotate(" + layer.rotation + "deg)", zIndex: selection.type === "text" && selection.id === layer.id ? 8 : 5 }} onPointerMove={moveTextPointer} onPointerUp={() => { textPointerRef.current = null; }} onPointerCancel={() => { textPointerRef.current = null; }}><button type="button" className="text-drag-grip" aria-label={"Move " + layer.name} onPointerDown={e => startTextPointer(e, layer, "drag")}><Move size={11}/></button><textarea aria-label={layer.name} className="canvas-text-layer" value={layer.content} onFocus={() => setSelection({ type: "text", id: layer.id })} onChange={e => updateText(layer.id, { content: e.target.value })} style={{ fontFamily: layer.font, fontSize: layer.size, color: layer.color, fontWeight: layer.weight, lineHeight: layer.lineHeight, letterSpacing: layer.letterSpacing + "em", textAlign: layer.align, opacity: layer.opacity }} />{selection.type === "text" && selection.id === layer.id && <button type="button" className="text-resize-handle" aria-label="Resize text box" onPointerDown={e => startTextPointer(e, layer, "resize")}/>}</div>)}
              <div className="page-corner">E.</div>
            </div>
          </div>
          <div className="canvas-footer"><span><Sparkles size={13}/> Select a text or photo layer to edit it independently</span><span>PORTRAIT · 2:3</span></div>
        </section>

        <aside className={"inspector " + (!showSettings ? "collapsed" : "")}>
          <div className="inspector-head"><div><span className="eyebrow">DESIGN CONTROLS</span><h2>Fine-tune <span>✳</span></h2></div><button className="collapse-button" onClick={() => setShowSettings(!showSettings)}><ArrowRight size={15}/></button></div>
          {showSettings && <div className="inspector-content">
            <div className="selected-layer"><div className="layer-icon">{selectedImage ? <ImageIcon size={15}/> : <Type size={15}/>}</div><div><strong>{selectedImage?.name ?? selectedText?.name ?? "Text layer"}</strong><small>{selectedImage ? "Independent photo layer" : "Independent text layer"} · Page {active + 1}</small></div><span className="layer-status">SELECTED</span></div>
            <div className="layer-actions"><button onClick={addText}><Plus size={13}/> Text</button><button onClick={() => fileInput.current?.click()}><Upload size={13}/> Photo</button><button onClick={duplicateSelected}><Copy size={13}/> Duplicate</button><button onClick={deleteSelected} disabled={!selectedImage && page.layers.length <= 1}><Trash2 size={13}/> Delete</button></div>

            <div className="background-controls">
              <div className="control-title"><label>PAGE BACKGROUND</label><span>THIS PAGE ONLY</span></div>
              <div className="background-actions"><button onClick={() => backgroundInput.current?.click()}><Upload size={13}/> Replace image</button><button onClick={restoreBackground}>Restore original</button></div>
              <div className="control-group"><div className="control-title"><label>BACKGROUND ZOOM</label><b>{page.background.zoom}%</b></div><input type="range" min="100" max="220" value={page.background.zoom} onChange={e => updateBackground({ zoom: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>HORIZONTAL POSITION</label><b>{page.background.x}%</b></div><input type="range" min="0" max="100" value={page.background.x} onChange={e => updateBackground({ x: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>VERTICAL POSITION</label><b>{page.background.y}%</b></div><input type="range" min="0" max="100" value={page.background.y} onChange={e => updateBackground({ y: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>BRIGHTNESS</label><b>{page.background.brightness}%</b></div><input type="range" min="40" max="160" value={page.background.brightness} onChange={e => updateBackground({ brightness: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>DARK OVERLAY</label><b>{page.background.overlay}%</b></div><input type="range" min="0" max="90" value={page.background.overlay} onChange={e => updateBackground({ overlay: Number(e.target.value) })}/></div>
            </div>

            <div className="split-controls"><div className="control-title"><label>MAGAZINE SPLIT SCREEN</label><span>EDITORIAL LAYOUT</span></div><button className={"split-toggle " + (page.split.enabled ? "chosen" : "")} onClick={() => updateSplit({ enabled: !page.split.enabled })}>{page.split.enabled ? "Disable split layout" : "Enable split layout"}</button>{page.split.enabled && <><p className="split-hint">The first two photo layers become the two panels. Add or reorder photos in the layer stack to change them.</p><div className="control-group"><div className="control-title"><label>DIVISION</label></div><div className="align-options"><button className={page.split.direction === "vertical" ? "chosen" : ""} onClick={() => updateSplit({ direction: "vertical" })}>Vertical</button><button className={page.split.direction === "horizontal" ? "chosen" : ""} onClick={() => updateSplit({ direction: "horizontal" })}>Horizontal</button></div></div><div className="control-group"><div className="control-title"><label>PANEL PROPORTION</label><b>{page.split.ratio}/{100-page.split.ratio}</b></div><input type="range" min="25" max="75" value={page.split.ratio} onChange={e => updateSplit({ ratio: Number(e.target.value) })}/></div><div className="control-group"><div className="control-title"><label>GUTTER</label><b>{page.split.gap}px</b></div><input type="range" min="0" max="24" value={page.split.gap} onChange={e => updateSplit({ gap: Number(e.target.value) })}/></div><div className="control-group"><div className="control-title"><label>DIVIDER COLOUR</label></div><div className="color-row"><label className="color-picker"><input type="color" value={page.split.dividerColor} onChange={e => updateSplit({ dividerColor: e.target.value })}/><span style={{ background: page.split.dividerColor }}/></label><code>{page.split.dividerColor}</code></div></div></>}</div>

            <div className="layer-stack"><div className="control-title"><label>PAGE LAYERS</label><span>{page.layers.length + page.images.length} TOTAL</span></div>
              {[...page.images.map(layer => ({ type: "image" as const, id: layer.id, name: layer.name })), ...page.layers.map(layer => ({ type: "text" as const, id: layer.id, name: layer.name }))].map(layer => <button key={layer.id} className={"stack-row " + (selection.id === layer.id ? "chosen" : "")} onClick={() => setSelection({ type: layer.type, id: layer.id })}><span>{layer.type === "image" ? <ImageIcon size={12}/> : <Type size={12}/>}</span>{layer.name}<small>{layer.type}</small></button>)}
            </div>

            {selectedImage ? <>
              <div className="control-group"><div className="control-title"><label>IMAGE NAME</label><span>LOCAL PHOTO</span></div><input className="text-control" value={selectedImage.name} onChange={e => updateSelectedImage({ name: e.target.value })}/></div>
              <div className="control-group"><div className="control-title"><label>POSITION · HORIZONTAL</label><b>{selectedImage.x}%</b></div><input type="range" min="0" max="100" value={selectedImage.x} onChange={e => updateSelectedImage({ x: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>POSITION · VERTICAL</label><b>{selectedImage.y}%</b></div><input type="range" min="0" max="100" value={selectedImage.y} onChange={e => updateSelectedImage({ y: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>WIDTH</label><b>{selectedImage.width}%</b></div><input type="range" min="10" max="95" value={selectedImage.width} onChange={e => updateSelectedImage({ width: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>HEIGHT</label><b>{selectedImage.height}%</b></div><input type="range" min="8" max="85" value={selectedImage.height} onChange={e => updateSelectedImage({ height: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>PHOTO ZOOM</label><b>{selectedImage.zoom}%</b></div><input type="range" min="100" max="250" value={selectedImage.zoom} onChange={e => updateSelectedImage({ zoom: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>CROP · HORIZONTAL</label><b>{selectedImage.cropX}%</b></div><input type="range" min="0" max="100" value={selectedImage.cropX} onChange={e => updateSelectedImage({ cropX: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>CROP · VERTICAL</label><b>{selectedImage.cropY}%</b></div><input type="range" min="0" max="100" value={selectedImage.cropY} onChange={e => updateSelectedImage({ cropY: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>BRIGHTNESS</label><b>{selectedImage.brightness}%</b></div><input type="range" min="0" max="200" value={selectedImage.brightness} onChange={e => updateSelectedImage({ brightness: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>CONTRAST</label><b>{selectedImage.contrast}%</b></div><input type="range" min="0" max="200" value={selectedImage.contrast} onChange={e => updateSelectedImage({ contrast: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>SATURATION</label><b>{selectedImage.saturation}%</b></div><input type="range" min="0" max="200" value={selectedImage.saturation} onChange={e => updateSelectedImage({ saturation: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>OPACITY</label><b>{selectedImage.opacity}%</b></div><input type="range" min="0" max="100" value={selectedImage.opacity} onChange={e => updateSelectedImage({ opacity: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>CORNER RADIUS</label><b>{selectedImage.radius}px</b></div><input type="range" min="0" max="40" value={selectedImage.radius} onChange={e => updateSelectedImage({ radius: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>PHOTO FRAME</label></div><div className="border-options">{[{label:"None",value:"none"},{label:"Ivory",value:"#f7f1e9"},{label:"Bronze",value:"#d5a77c"},{label:"Ink",value:"#191919"}].map(item => <button key={item.value} className={selectedImage.border === item.value ? "chosen" : ""} onClick={() => updateSelectedImage({ border: item.value })}>{item.label}</button>)}</div></div>
              <div className="layer-actions"><button onClick={() => moveImage("up")}><BringToFront size={13}/> Forward</button><button onClick={() => moveImage("down")}><SendToBack size={13}/> Backward</button><button onClick={() => updateSelectedImage({ visible: !selectedImage.visible })}>{selectedImage.visible ? "Hide" : "Show"}</button></div>
            </> : selectedText ? <>
              <div className="control-group"><div className="control-title"><label>CONTENT</label><span>EDIT THIS LAYER</span></div><textarea className="content-input" value={selectedText.content} onChange={e => updateSelectedText({ content: e.target.value })} rows={3}/></div>
              <div className="control-group"><div className="control-title"><label>TYPEFACE</label><span>PER LAYER</span></div><select value={selectedText.font} onChange={e => updateSelectedText({ font: e.target.value })}>{fontOptions.map(f => <option key={f}>{f}</option>)}</select></div>
              <div className="control-group"><div className="control-title"><label>FONT SIZE</label><b>{selectedText.size}px</b></div><input type="range" min="9" max="88" value={selectedText.size} onChange={e => updateSelectedText({ size: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>FONT WEIGHT</label><b>{selectedText.weight}</b></div><input type="range" min="300" max="800" step="100" value={selectedText.weight} onChange={e => updateSelectedText({ weight: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>LINE HEIGHT</label><b>{selectedText.lineHeight.toFixed(2)}</b></div><input type="range" min="0.8" max="2" step="0.05" value={selectedText.lineHeight} onChange={e => updateSelectedText({ lineHeight: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>LETTER SPACING</label><b>{selectedText.letterSpacing.toFixed(2)}em</b></div><input type="range" min="-0.08" max="0.2" step="0.01" value={selectedText.letterSpacing} onChange={e => updateSelectedText({ letterSpacing: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>ALIGNMENT</label></div><div className="align-options"><button className={selectedText.align === "left" ? "chosen" : ""} onClick={() => updateSelectedText({ align: "left" })}><AlignLeft size={15}/></button><button className={selectedText.align === "center" ? "chosen" : ""} onClick={() => updateSelectedText({ align: "center" })}><AlignCenter size={15}/></button><button className={selectedText.align === "right" ? "chosen" : ""} onClick={() => updateSelectedText({ align: "right" })}><AlignRight size={15}/></button></div></div>
              <div className="control-group"><div className="control-title"><label>TEXT COLOUR</label><span>PER LAYER</span></div><div className="color-row"><label className="color-picker"><input type="color" value={selectedText.color} onChange={e => updateSelectedText({ color: e.target.value })}/><span style={{ background: selectedText.color }}/></label><code>{selectedText.color}</code><div className="swatches">{["#f7f1e9","#191919","#d5a77c","#d8b5c1"].map(c => <button key={c} style={{ background: c }} onClick={() => updateSelectedText({ color: c })}/>)}</div></div></div>
              <div className="control-group"><div className="control-title"><label>OPACITY</label><b>{Math.round(selectedText.opacity * 100)}%</b></div><input type="range" min="0.1" max="1" step="0.05" value={selectedText.opacity} onChange={e => updateSelectedText({ opacity: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>ROTATION</label><b>{selectedText.rotation}°</b></div><input type="range" min="-180" max="180" value={selectedText.rotation} onChange={e => updateSelectedText({ rotation: Number(e.target.value) })}/></div>
              <div className="control-group"><div className="control-title"><label>TEXT BOX WIDTH</label><b>{selectedText.width}%</b></div><input type="range" min="12" max="96" value={selectedText.width} onChange={e => updateSelectedText({ width: Number(e.target.value) })}/></div>
            </> : null}
            <div className="control-group"><div className="control-title"><label>PAGE FRAME</label><span>PAGE DECORATION</span></div><div className="border-options">{borderOptions.map(b => <button key={b} className={border === b ? "chosen" : ""} onClick={() => setBorder(b)}>{b}</button>)}</div></div>
            <div className="control-group"><div className="control-title"><label>ACCENT COLOUR</label><span>MAGAZINE DETAIL</span></div><div className="color-row"><label className="color-picker"><input type="color" value={accent} onChange={e => setAccent(e.target.value)}/><span style={{ background: accent }}/></label><code>{accent}</code></div></div>
            {uploadError && <p className="upload-error">{uploadError}</p>}
            <div className="inspector-note"><WandSparkles size={15}/><p>Photos are added locally in your browser. They are not uploaded to a server.</p></div>
          </div>}
        </aside>
      </div>
    </main>
  );
}
