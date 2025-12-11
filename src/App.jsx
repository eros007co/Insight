import React, { useRef, useState, useEffect, useCallback, useLayoutEffect } from "react";
import { 
  Pen, Highlighter, Hand, MousePointer2, Scissors, Type, 
  Sparkles, ChevronLeft, ChevronRight, Plus, Trash2, Link as LinkIcon, 
  MessageSquare, Send, Globe, Search, ExternalLink, Library, 
  Eye, EyeOff, Save, FolderOpen, Wand2, X, FileText, Check, Eraser, Settings,
  Share
} from "lucide-react";

// --- CONFIGURATION ---
const apiKey = ""; // The execution environment provides the key at runtime

// --- MOCK DATA ---
const NOTE_TYPES = [
  { id: 'question', color: '#fbbf24', label: 'Question' },
  { id: 'concept', color: '#f472b6', label: 'Concept' },
  { id: 'idea', color: '#60a5fa', label: 'Idea' },
  { id: 'image', color: '#a78bfa', label: 'Image' }
];

const SAMPLE_PROJECTS = [
  {
    id: 'proj-1',
    title: 'My Research',
    docs: []
  }
];

// --- HELPER FUNCTIONS ---

function isPointInPolygon(p, polygon) {
  if (polygon.length < 3) return false;
  let isInside = false;
  let minX = polygon[0].x, maxX = polygon[0].x;
  let minY = polygon[0].y, maxY = polygon[0].y;

  for (let n = 1; n < polygon.length; n++) {
    const q = polygon[n];
    minX = Math.min(q.x, minX); maxX = Math.max(q.x, maxX);
    minY = Math.min(q.y, minY); maxY = Math.max(q.y, maxY);
  }

  if (p.x < minX || p.x > maxX || p.y < minY || p.y > maxY) return false;

  let i = 0, j = polygon.length - 1;
  for (i, j; i < polygon.length; j = i++) {
    if (((polygon[i].y > p.y) !== (polygon[j].y > p.y)) &&
        (p.x < (polygon[j].x - polygon[i].x) * (p.y - polygon[i].y) / (polygon[j].y - polygon[i].y) + polygon[i].x)) {
      isInside = !isInside;
    }
  }
  return isInside;
}

// Estimate height based on text content to ensure visibility
const estimateHeight = (text, fontSize = 16, width = 260) => {
    if (!text) return 100;
    // Approximate char width ~0.6 of font size, 220px is rough usable width inside padding
    const charsPerLine = Math.floor((width - 40) / (fontSize * 0.6)); 
    const lines = Math.ceil(text.length / charsPerLine) + (text.split('\n').length - 1);
    const lineHeight = fontSize * 1.5;
    const padding = 60; // Top/Bottom padding + buffer
    return Math.max(100, (lines * lineHeight) + padding);
};

// --- COMPONENTS ---

// New Component: Detects iOS Safari and prompts install
const IOSInstallPrompt = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Check if iOS (iPad/iPhone)
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    // Check if not already in "standalone" (app) mode
    const isStandalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    
    if (isIOS && !isStandalone) {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-80 bg-white/90 backdrop-blur-xl border border-indigo-100 p-4 rounded-2xl shadow-2xl z-[100] animate-in slide-in-from-bottom duration-500 pointer-events-auto">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-bold text-slate-800">Install as App</h4>
        <button onClick={() => setShow(false)}><X className="w-4 h-4 text-slate-400" /></button>
      </div>
      <p className="text-sm text-slate-600 mb-3 leading-relaxed">
        For the best experience, add this to your home screen to use it full-screen like a native app.
      </p>
      <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 bg-indigo-50 p-2 rounded-lg">
        <span>1. Tap Share</span>
        <Share className="w-4 h-4" />
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 bg-indigo-50 p-2 rounded-lg mt-1">
        <span>2. Select "Add to Home Screen"</span>
        <Plus className="w-4 h-4 border border-current rounded-[4px] p-0.5" />
      </div>
    </div>
  );
};

function WebBrowser() {
  const [url, setUrl] = useState("https://en.wikipedia.org/wiki/Artificial_intelligence");
  const [inputVal, setInputVal] = useState("https://en.wikipedia.org/wiki/Artificial_intelligence");
  const [isLoading, setIsLoading] = useState(false);
  const [wikiContent, setWikiContent] = useState(null);
  const [error, setError] = useState(null);

  const navigate = async () => {
    let target = inputVal.trim();
    if (!target.startsWith('http')) target = 'https://' + target;
    setUrl(target);
    setError(null);
    setWikiContent(null);
    setIsLoading(true);

    if (target.includes('wikipedia.org')) {
      try {
        const title = target.split('/wiki/')[1] || target.split('wikipedia.org/')[1];
        if (title) {
          const api = `https://en.wikipedia.org/api/rest_v1/page/html/${title}`;
          const res = await fetch(api);
          if (!res.ok) throw new Error('Wiki Page Not Found');
          const html = await res.text();
          const cleanHtml = html.replace(/<a href="\.\/([^"]+)"/g, 'href="https://en.wikipedia.org/wiki/$1" target="_blank"');
          setWikiContent(cleanHtml);
        } else {
          throw new Error("Invalid Wiki URL");
        }
      } catch (err) {
        setError("Could not load Wikipedia page via API. Falling back to iframe.");
      }
    }
    setIsLoading(false);
  };

  const handleDragStart = (e) => {
    const text = window.getSelection().toString();
    if (text) {
      e.dataTransfer.setData('text/plain', text);
      e.dataTransfer.setData('application/insight-source', JSON.stringify({ type: 'web', url: url }));
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/30 backdrop-blur-sm">
      <div className="p-3 bg-white/80 backdrop-blur border-b border-slate-200 flex gap-2 shadow-sm z-10">
        <div className="flex-1 flex items-center bg-slate-100/50 rounded-xl px-3 border border-slate-200 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 transition-all shadow-inner">
          <Globe className="w-4 h-4 text-slate-400 mr-2" />
          <input 
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 text-slate-700 placeholder:text-slate-400 focus:outline-none" 
            value={inputVal} 
            onChange={(e) => setInputVal(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && navigate()}
            placeholder="Enter URL (Wikipedia works best)..." 
          />
        </div>
        <button onClick={navigate} className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
          <Search className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 relative overflow-hidden bg-white/60">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-20 backdrop-blur-sm">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {wikiContent ? (
          <div 
            className="h-full overflow-auto p-8 prose prose-sm max-w-none prose-headings:text-slate-800 prose-p:text-slate-600 prose-a:text-indigo-600 select-text cursor-text" 
            dangerouslySetInnerHTML={{ __html: wikiContent }}
            onDragStart={handleDragStart} 
          />
        ) : (
          <div className="w-full h-full flex flex-col">
            <iframe 
              src={url} 
              title="Web Browser" 
              className="flex-1 w-full h-full border-none bg-white" 
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms" 
              onError={() => setError("Connection Refused")} 
            />
            <div className="bg-amber-50 border-t border-amber-200 p-2 text-xs text-amber-800 flex justify-between items-center shrink-0">
              <span>! Some sites block embedding.</span>
              <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-semibold hover:underline">
                Open in New Tab <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PdfViewer({ url, page = 1, onPageChange, highlightText, sourceData, showLinks, onToggleLinks }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const [numPages, setNumPages] = useState(0);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pageText, setPageText] = useState("");
  const [textItems, setTextItems] = useState([]); // Store detailed text items
  const [pdfViewport, setPdfViewport] = useState(null); // Store viewport for mapping
  
  const [pdfTool, setPdfTool] = useState('text'); // 'scroll', 'text', 'pen', 'highlighter', 'lasso', 'snip'
  const [lassoPath, setLassoPath] = useState([]);
  const [pdfSelectionRect, setPdfSelectionRect] = useState(null); // For rectangular snip
  const [isDrawing, setIsDrawing] = useState(false);
  const [cutouts, setCutouts] = useState([]);
  // FIX: Initialize pdfAnnotations to handle iteration safely
  const [pdfAnnotations, setPdfAnnotations] = useState({});
  const [pdfActiveStroke, setPdfActiveStroke] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadPdf = async () => {
      if (!window.pdfjsLib) return;
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      try {
        const doc = await window.pdfjsLib.getDocument(url).promise;
        if (isMounted) { setPdfDoc(doc); setNumPages(doc.numPages); }
      } catch (err) { console.error(err); }
    };

    if (window.pdfjsLib) loadPdf();
    else {
      const i = setInterval(() => { if (window.pdfjsLib) { clearInterval(i); loadPdf(); } }, 500);
      return () => clearInterval(i);
    }
    return () => { isMounted = false; };
  }, [url]);

  useEffect(() => {
    setCutouts([]); setLassoPath([]); setPdfActiveStroke(null); setPageText(""); setTextItems([]); setPdfSelectionRect(null);
  }, [page, url]);

  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current || !containerRef.current) return;
    try {
      if (renderTaskRef.current) { 
        renderTaskRef.current.cancel(); 
        try { await renderTaskRef.current.promise; } catch (err) {} 
      }
      
      const p = await pdfDoc.getPage(page);
      if (!containerRef.current || !canvasRef.current) return;

      const containerWidth = containerRef.current.clientWidth;
      const unscaledViewport = p.getViewport({ scale: 1 });
      const scale = (containerWidth - 48) / unscaledViewport.width;
      const viewport = p.getViewport({ scale });
      setPdfViewport(viewport); // Save viewport for text layer

      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = { canvasContext: context, viewport: viewport };
      const renderTask = p.render(renderContext);
      renderTaskRef.current = renderTask;
      await renderTask.promise;

      // Fetch text content for selection
      const textContent = await p.getTextContent();
      const strings = textContent.items.map(item => item.str);
      setPageText(strings.join(" "));
      setTextItems(textContent.items); // Save detailed items
    } catch (err) {}
  }, [pdfDoc, page]);

  useEffect(() => { renderPage(); return () => { if (renderTaskRef.current) renderTaskRef.current.cancel(); }; }, [renderPage]);

  useEffect(() => {
    if (!containerRef.current) return;
    let timeoutId;
    const ro = new ResizeObserver(() => { 
      clearTimeout(timeoutId); 
      timeoutId = setTimeout(() => { renderPage(); }, 100); 
    });
    ro.observe(containerRef.current);
    return () => { ro.disconnect(); clearTimeout(timeoutId); };
  }, [renderPage]);

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e) => {
    if (pdfTool === 'scroll' || pdfTool === 'text') return;
    e.preventDefault();
    setIsDrawing(true);
    
    try { e.target.setPointerCapture(e.pointerId); } catch(err){}

    const p = getPoint(e);

    if (pdfTool === 'lasso') {
        // Start of freehand lasso
        setLassoPath([p]);
    } else if (pdfTool === 'snip') {
        // Start of rectangular snip
        setPdfSelectionRect({ startX: p.x, startY: p.y, x: p.x, y: p.y, w: 0, h: 0 });
    } else if (pdfTool === 'pen' || pdfTool === 'highlighter') {
        setPdfActiveStroke([p]);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDrawing) return;
    const p = getPoint(e);

    if (pdfTool === 'lasso') {
        // Fix: Update lassoPath during move
        setLassoPath(prev => [...prev, p]);
    } else if (pdfTool === 'snip' && pdfSelectionRect) {
        const s = pdfSelectionRect;
        const x = Math.min(s.startX, p.x);
        const y = Math.min(s.startY, p.y);
        const w = Math.abs(p.x - s.startX);
        const h = Math.abs(p.y - s.startY);
        setPdfSelectionRect({ ...s, x, y, w, h });
    } else if (pdfTool === 'pen' || pdfTool === 'highlighter') {
        setPdfActiveStroke(prev => [...prev, p]);
    }
  };

  const handlePointerUp = (e) => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    try { e.target.releasePointerCapture(e.pointerId); } catch(err){}

    if (pdfTool === 'lasso') { 
      if (lassoPath.length > 5) createCutout(lassoPath); 
      setLassoPath([]); 
    } else if (pdfTool === 'snip' && pdfSelectionRect) {
        const { x, y, w, h } = pdfSelectionRect;
        if (w > 5 && h > 5) {
            // Convert rect to path points for createCutout
            const path = [
                { x, y },
                { x: x + w, y },
                { x: x + w, y: y + h },
                { x, y: y + h }
            ];
            createCutout(path);
        }
        setPdfSelectionRect(null);
    } else if ((pdfTool === 'pen' || pdfTool === 'highlighter') && pdfActiveStroke) {
      const pathData = `M ${pdfActiveStroke.map(p => `${p.x} ${p.y}`).join(' L')}`;
      const type = pdfTool;
      setPdfAnnotations(prev => ({ ...prev, [page]: [...(prev[page] || []), { d: pathData, type }] }));
      setPdfActiveStroke(null);
    }
  };

  const createCutout = (path) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    path.forEach(p => { 
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); 
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); 
    });
    
    const w = maxX - minX; const h = maxY - minY;
    if (w < 10 || h < 10) return;

    const tempC = document.createElement('canvas');
    tempC.width = w; tempC.height = h;
    const ctx = tempC.getContext('2d');
    ctx.translate(-minX, -minY);
    ctx.beginPath();
    path.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(canvas, 0, 0);

    setCutouts(prev => [...prev, { 
      id: Math.random().toString(36).slice(2, 9), 
      url: tempC.toDataURL(), 
      x: minX, y: minY, w, h,
      ratioY: minY / canvas.height // Store ratio for traceback
    }]);
    
    // Switch back to scroll tool after cutout
    setPdfTool('scroll');
  };

  const ToolButton = ({ active, onClick, icon: Icon, title, extraClass = "" }) => (
    <button 
      onClick={onClick} 
      className={`p-2 rounded-lg transition-all duration-200 flex items-center justify-center relative ${
        active ? 'bg-white shadow-md text-indigo-600 ring-1 ring-black/5 scale-105' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
      } ${extraClass}`} 
      title={title}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  const toggleDrawTool = () => {
    if (pdfTool === 'pen') setPdfTool('highlighter');
    else if (pdfTool === 'highlighter') setPdfTool('pen');
    else setPdfTool('pen');
  };

  const toggleSnipTool = () => {
    if (pdfTool === 'lasso') setPdfTool('snip');
    else if (pdfTool === 'snip') setPdfTool('lasso');
    else setPdfTool('snip');
  };

  const isDrawActive = pdfTool === 'pen' || pdfTool === 'highlighter';
  const isSnipActive = pdfTool === 'lasso' || pdfTool === 'snip';

  return (
    <div ref={containerRef} className="flex flex-col items-center w-full h-full bg-slate-50/50 overflow-y-auto overflow-x-hidden pt-6 pb-24 relative" id="pdf-container">
      <div 
        className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl ring-1 ring-black/5 rounded-full px-5 py-2.5 flex items-center gap-4 z-50 transition-all duration-300 hover:scale-105"
      >
        <div className="flex items-center gap-1 text-sm font-medium text-slate-600">
          <button onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page <= 1} className="hover:text-indigo-600 disabled:opacity-30 p-1 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
          <span className="font-mono text-xs text-slate-400 mx-1">{page} / {numPages}</span>
          <button onClick={() => onPageChange(Math.min(numPages, page + 1))} disabled={page >= numPages} className="hover:text-indigo-600 disabled:opacity-30 p-1 transition-colors"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="w-px h-6 bg-slate-200"></div>
        <div className="flex items-center gap-1">
          <ToolButton active={showLinks} onClick={() => onToggleLinks(!showLinks)} icon={showLinks ? Eye : EyeOff} title="Toggle Threads" />
          <div className="w-px h-6 bg-slate-200 mx-1"></div>
          <ToolButton active={pdfTool === 'scroll'} onClick={() => setPdfTool('scroll')} icon={Hand} title="Scroll" />
          <ToolButton active={pdfTool === 'text'} onClick={() => setPdfTool('text')} icon={Type} title="Select Text" />
          
          <button 
            onClick={toggleDrawTool}
            className={`p-2 rounded-lg transition-all duration-200 flex items-center justify-center relative ${
              isDrawActive ? 'bg-white shadow-md text-indigo-600 ring-1 ring-black/5 scale-105' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
            title="Pen / Highlighter"
          >
            <Pen className="w-4 h-4" />
            {pdfTool === 'highlighter' && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 border border-white rounded-full"></span>}
          </button>

          <button 
            onClick={toggleSnipTool}
            className={`p-2 rounded-lg transition-all duration-200 flex items-center justify-center relative ${
              isSnipActive ? 'bg-white shadow-md text-indigo-600 ring-1 ring-black/5 scale-105' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
            title="Snip / Lasso"
          >
            <Scissors className="w-4 h-4" />
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold -mt-0.5 text-white pointer-events-none" style={{ textShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
              {pdfTool === 'snip' ? 'R' : (pdfTool === 'lasso' ? 'F' : '')}
            </div>
          </button>

        </div>
      </div>

      <div 
        className="relative shadow-2xl shadow-indigo-100/50 ring-1 ring-black/5 bg-white rounded-lg overflow-hidden transition-all duration-300"
        style={{ 
          touchAction: (pdfTool === 'lasso' || pdfTool === 'snip' || pdfTool === 'pen' || pdfTool === 'highlighter') ? 'none' : 'auto',
          cursor: (pdfTool === 'lasso' || pdfTool === 'snip' || pdfTool === 'pen' || pdfTool === 'highlighter') ? 'crosshair' : 'default'
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <canvas ref={canvasRef} className="block" />
        
        {pdfViewport && textItems.length > 0 && (
          <div className="absolute inset-0 z-30 pointer-events-none">
             {textItems.map((item, i) => {
               const tx = item.transform;
               const scale = pdfViewport.scale;
               const x = tx[4] * scale;
               const fontSize = Math.sqrt(tx[0]*tx[0] + tx[1]*tx[1]) * scale; 
               const y = pdfViewport.height - (tx[5] * scale) - fontSize * 0.8; 
               
               return (
                 <span 
                   key={i}
                   className="pdf-text-span absolute whitespace-pre select-text text-transparent cursor-text pointer-events-auto transition-colors duration-500"
                   style={{
                     left: x,
                     top: y,
                     fontSize: `${fontSize}px`,
                     fontFamily: 'sans-serif',
                     lineHeight: 1,
                     transformOrigin: '0% 0%',
                   }}
                   data-text={item.str}
                   onDragStart={(e) => {
                      const text = window.getSelection().toString();
                      e.dataTransfer.setData('text/plain', text);
                      e.dataTransfer.setData('application/insight-source', JSON.stringify({ ...sourceData, page: page }));
                   }}
                 >
                   {item.str}
                 </span>
               );
             })}
          </div>
        )}

        <svg className="absolute inset-0 pointer-events-none z-20" style={{ width: '100%', height: '100%' }}>
          {isDrawing && pdfTool === 'lasso' && (
            <path 
              d={`M ${lassoPath.map(p => `${p.x} ${p.y}`).join(' L')}`} 
              fill="rgba(99, 102, 241, 0.15)" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 4" 
            />
          )}
          {isDrawing && pdfTool === 'snip' && pdfSelectionRect && (
            <rect 
              x={pdfSelectionRect.x} 
              y={pdfSelectionRect.y} 
              width={pdfSelectionRect.w} 
              height={pdfSelectionRect.h} 
              fill="rgba(99, 102, 241, 0.15)" 
              stroke="#6366f1" 
              strokeWidth="2" 
              strokeDasharray="4 4" 
            />
          )}
          {/* FIX: Ensure pdfAnnotations[page] is an array before mapping */}
          {(Array.isArray(pdfAnnotations[page]) ? pdfAnnotations[page] : []).map((ann, i) => (
            <path 
              key={i} d={ann.d} fill="none" 
              stroke={ann.type === 'highlighter' ? '#facc15' : '#ef4444'}
              strokeWidth={ann.type === 'highlighter' ? "12" : "2.5"} 
              strokeLinecap="round" strokeLinejoin="round" 
              opacity={ann.type === 'highlighter' ? "0.4" : "0.9"}
              style={{ mixBlendMode: ann.type === 'highlighter' ? 'multiply' : 'normal' }} 
            />
          ))}
          {isDrawing && (pdfTool === 'pen' || pdfTool === 'highlighter') && pdfActiveStroke && (
            <path 
              d={`M ${pdfActiveStroke.map(p => `${p.x} ${p.y}`).join(' L')}`} 
              fill="none" 
              stroke={pdfTool === 'highlighter' ? '#facc15' : '#ef4444'} 
              strokeWidth={pdfTool === 'highlighter' ? "12" : "2.5"} 
              strokeLinecap="round" strokeLinejoin="round" 
              opacity={pdfTool === 'highlighter' ? "0.4" : "1"} 
            />
          )}
        </svg>

        {cutouts.map(cut => (
          <div 
            key={cut.id} 
            id={`source-cutout-${cut.id}`}
            draggable 
            onDragStart={(e) => {
              e.dataTransfer.setData('application/json', JSON.stringify({ 
                type: 'image', 
                src: cut.url, 
                w: cut.w, 
                h: cut.h, 
                sourceDocId: sourceData.docId,
                originalCutoutId: cut.id,
                sourcePage: page, // Pass page info
                pdfYRatio: cut.ratioY // Pass Y position info
              }));
              e.dataTransfer.effectAllowed = "copy";
            }}
            className="absolute border-2 border-indigo-500 shadow-2xl cursor-grab hover:scale-105 transition-all duration-200 bg-white z-30 rounded-sm"
            style={{ 
              left: cut.x, top: cut.y, width: cut.w, height: cut.h, 
              backgroundImage: `url(${cut.url})`, backgroundSize: 'cover' 
            }}
          >
            <button 
              onClick={(e) => {e.stopPropagation(); setCutouts(c => c.filter(x => x.id !== cut.id))}}
              className="absolute -top-2.5 -right-2.5 w-5 h-5 bg-white text-rose-500 border border-rose-100 rounded-full flex items-center justify-center shadow-sm hover:bg-rose-50 hover:scale-110 transition-transform"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const RichMessage = ({ msg }) => {
  const isUser = msg.role === 'user';
  
  let textContent = "";
  if (typeof msg.text === 'string') {
    textContent = msg.text;
  } else if (typeof msg.text === 'object' && msg.text !== null) {
      if (msg.text.answer) {
          textContent = msg.text.answer;
      } else if (msg.text.text) {
          textContent = msg.text.text;
      } else {
          textContent = JSON.stringify(msg.text, null, 2);
      }
  }

  const formatText = (text) => {
    const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const ytMatch = text.match(youtubeRegex);
    const videoId = ytMatch ? ytMatch[1] : null;

    let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Basic Markdown
    html = html.replace(/```([\s\S]*?)```/g, '<pre class="bg-slate-800 text-slate-100 p-2 rounded my-2 text-xs overflow-auto">$1</pre>');
    html = html.replace(/`([^`]+)`/g, '<code class="bg-slate-200 text-slate-700 px-1 rounded text-xs">$1</code>');
    html = html.replace(/^\s*-\s+(.*)$/gm, '<li class="ml-4 list-disc">$1</li>');
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-blue-600 underline">$1</a>');

    // KaTeX Support
    if (window.katex) {
        // Block math $$...$$
        html = html.replace(/\$\$([\s\S]*?)\$\$/g, (match, tex) => {
            try { return window.katex.renderToString(tex, { displayMode: true }); } catch(e) { return match; }
        });
        // Inline math $...$
        html = html.replace(/\$([^$]+?)\$/g, (match, tex) => {
            try { return window.katex.renderToString(tex, { displayMode: false }); } catch(e) { return match; }
        });
    }
    
    return { __html: html, videoId };
  };

  const { __html, videoId } = formatText(textContent);

  if (msg.type === 'image') {
    return (
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
        <div className="max-w-[85%] p-2 rounded-2xl shadow-sm bg-white border border-slate-200 rounded-bl-none overflow-hidden">
          <img 
            src={msg.src} 
            alt="Generated" 
            className="w-full h-auto rounded-lg" 
            draggable 
            onDragStart={(e) => {
              e.dataTransfer.setData('application/json', JSON.stringify({ type: 'image', src: msg.src, w: 400, h: 400 }));
            }} 
          />
          <div className="text-xs text-slate-400 mt-1 px-1">Generated by Imagen</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[90%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
        isUser ? 'bg-indigo-600 text-white rounded-br-none shadow-indigo-200' : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none shadow-sm'
      }`}>
        <div dangerouslySetInnerHTML={{ __html }} />
        {videoId && !isUser && (
          <div className="mt-3 rounded-xl overflow-hidden shadow-md">
            <iframe 
              width="100%" height="200" 
              src={`https://www.youtube.com/embed/${videoId}`} 
              title="YouTube video player" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>
        )}
      </div>
    </div>
  );
};

// --- HANDWRITING INPUT COMPONENT ---
const HandwritingInput = ({ onComplete, onCancel }) => {
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const timeoutRef = useRef(null);
    
    // Setup canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if(canvas) {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
            const ctx = canvas.getContext('2d');
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#000';
        }
    }, []);
    
    const startDraw = (e) => {
        setIsDrawing(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
        try { e.target.setPointerCapture(e.pointerId); } catch(err){}
    };
    
    const draw = (e) => {
        if(!isDrawing) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.stroke();
    };
    
    const endDraw = (e) => {
        setIsDrawing(false);
        try { e.target.releasePointerCapture(e.pointerId); } catch(err){}
        
        // Auto-submit after 1.5 seconds of inactivity
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
              handleSubmit();
        }, 1500);
    };
    
    const handleSubmit = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        const canvas = canvasRef.current;
        // Check if canvas is empty to avoid sending blank images
        const blank = document.createElement('canvas');
        blank.width = canvas.width;
        blank.height = canvas.height;
        if (canvas.toDataURL() === blank.toDataURL()) return;
        
        const base64 = canvas.toDataURL('image/png').split(',')[1];
        onComplete(base64);
    }
    
    return (
        <div className="relative h-24 border border-indigo-200 rounded-2xl bg-white/50 backdrop-blur-sm overflow-hidden touch-none w-full shadow-inner">
             <canvas 
                ref={canvasRef} 
                className="w-full h-full cursor-crosshair"
                onPointerDown={startDraw}
                onPointerMove={draw}
                onPointerUp={endDraw}
             />
             <div className="absolute top-2 right-2 flex gap-1">
                 <button onClick={onCancel} className="p-1 bg-white/80 rounded-full shadow text-slate-500 hover:text-red-500"><X className="w-4 h-4"/></button>
                 <button onClick={handleSubmit} className="p-1 bg-indigo-600 rounded-full shadow text-white hover:bg-indigo-700"><Check className="w-4 h-4"/></button>
             </div>
             <div className="absolute bottom-1 left-2 text-[10px] text-slate-400 pointer-events-none font-medium uppercase tracking-wide">Handwriting Input...</div>
        </div>
    );
};

// --- MAIN APP ---

export default function App() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const loadFromFileRef = useRef(null);
  const panPointer = useRef({ down: false, start: null });
  const connectState = useRef({ drawing: false, fromId: null, tempPos: { x: 0, y: 0 } });
  const resizeState = useRef({ active: false, id: null, start: null, handle: null });
  const selectionRef = useRef(null);
  const isItemDragging = useRef(false); 
  
  const [isDrawing, setIsDrawing] = useState(false);

  const [projects, setProjects] = useState(SAMPLE_PROJECTS);
  const [activeProjectIndex] = useState(0);
  const [canvasItems, setCanvasItems] = useState([]);
  const [connections, setConnections] = useState([]);
  const [strokes, setStrokes] = useState([]);
  const [computedLinks, setComputedLinks] = useState([]);
  const [forceUpdate, setForceUpdate] = useState(0); 
  
  const [traceTarget, setTraceTarget] = useState(null);
  const [dividerX, setDividerX] = useState(40);
  const [draggingDivider, setDraggingDivider] = useState(false);
  const [leftTab, setLeftTab] = useState('library');
  const [showLinks, setShowLinks] = useState(true);

  const [tool, setTool] = useState('pan');
  const [penColor, setPenColor] = useState('#1e293b');
  const [penWidth, setPenWidth] = useState(3);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [lassoPoints, setLassoPoints] = useState(null);
  const [defaultFontSize, setDefaultFontSize] = useState(16);

  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [selectionRect, setSelectionRect] = useState(null);
  const [linkBehavior] = useState('rigid');
  const [linkStiffness] = useState(0.6);
  
  const [hoveredItemId, setHoveredItemId] = useState(null);
  const [theme, setTheme] = useState('light');
  const [accent] = useState('#6366f1');

  const [activeDocId, setActiveDocId] = useState(null);
  const [activePdfPage, setActivePdfPage] = useState(1);
  const [pdfHighlight, setPdfHighlight] = useState(null);
  const [isDocChatOpen, setIsDocChatOpen] = useState(false);
  
  const [pendingChatImage, setPendingChatImage] = useState(null);
  const [isChatHandwriting, setIsChatHandwriting] = useState(false);

  const [globalChatMessages, setGlobalChatMessages] = useState([]);
  const [globalChatInput, setGlobalChatInput] = useState("");
  const [isGlobalGenerating, setIsGlobalGenerating] = useState(false);
  const [geminiMode, setGeminiMode] = useState('project');

  // --- NEW: Optimize for iOS Web App Mode & Add App Icon ---
  useLayoutEffect(() => {
    // 1. Meta Tags for PWA Mode
    const metaTags = [
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { name: 'apple-mobile-web-app-title', content: 'Insight' },
      // Force viewport to prevent zooming for a native app feel
      { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover' }
    ];

    metaTags.forEach(t => {
      let tag = document.querySelector(`meta[name="${t.name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.name = t.name;
        document.head.appendChild(tag);
      }
      tag.content = t.content;
    });

    // 2. Inject Custom App Icon (Indigo Background with Sparkle)
    const iconSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" style="background-color:#4f46e5">
        <path fill="white" d="M374.3 268.2c-1.7-2.6-4.2-4.6-7.1-5.7l-72.8-27.7c-4.9-1.9-9-5.9-10.9-10.9l-27.7-72.8c-2.3-6-8-10-14.5-10s-12.2 4-14.5 10l-27.7 72.8c-1.9 4.9-5.9 9-10.9 10.9l-72.8 27.7c-6 2.3-10 8-10 14.5s4 12.2 10 14.5l72.8 27.7c4.9 1.9 9 5.9 10.9 10.9l27.7 72.8c2.3 6 8 10 14.5 10s12.2-4 14.5-10l27.7-72.8c1.9-4.9 5.9-9 10.9-10.9l72.8-27.7c2.9-1.1 5.4-3.1 7.1-5.7z"/>
      </svg>
    `;
    const iconUrl = `data:image/svg+xml;base64,${btoa(iconSvg)}`;
    
    let link = document.querySelector("link[rel='apple-touch-icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'apple-touch-icon';
      document.head.appendChild(link);
    }
    link.href = iconUrl;

    // 3. Inject Manifest for Android/Chrome
    const manifest = {
      name: "Insight Research",
      short_name: "Insight",
      start_url: ".",
      display: "standalone",
      background_color: "#f8fafc",
      theme_color: "#4f46e5",
      icons: [{ src: iconUrl, sizes: "512x512", type: "image/svg+xml" }]
    };
    const manifestBlob = new Blob([JSON.stringify(manifest)], {type: 'application/manifest+json'});
    const manifestUrl = URL.createObjectURL(manifestBlob);
    
    let manifestLink = document.querySelector("link[rel='manifest']");
    if (!manifestLink) {
        manifestLink = document.createElement('link');
        manifestLink.rel = 'manifest';
        document.head.appendChild(manifestLink);
    }
    manifestLink.href = manifestUrl;

  }, []);
  // --- END NEW CODE ---

  // API Key Handling
  const [userApiKey, setUserApiKey] = useState(localStorage.getItem("insight_api_key") || "");
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
      localStorage.setItem("insight_api_key", userApiKey);
  }, [userApiKey]);

  const panRef = useRef({ x: 0, y: 0 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  useEffect(() => { panRef.current = pan; }, [pan]);
  const [zoom, setZoom] = useState(1);
  const releaseTolerance = 60; 

  // --- HELPER FUNCTIONS ---

  const saveToFile = () => {
    const data = { canvasItems, connections, projects };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `insight-project-${new Date().toISOString().slice(0, 10)}.insight`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const exportAsPDF = async () => {
    if (!canvasRef.current || !window.html2canvas || !window.jspdf) {
        alert("Export tools not loaded. Please wait a moment.");
        return;
    }
    
    // Temporarily hide UI elements for clean capture if needed
    // For now, we capture the visible canvas area
    try {
        const canvas = await window.html2canvas(canvasRef.current, {
            scale: 2, // Higher resolution
            useCORS: true,
            backgroundColor: '#f8fafc' // Slate-50 matches background
        });
        
        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'landscape',
        });
        
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('insight-research-canvas.pdf');
    } catch (err) {
        console.error("PDF Export failed", err);
        alert("Could not export PDF. Please ensure content is visible and try again.");
    }
  };

  const handleLoadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.canvasItems) setCanvasItems(data.canvasItems);
      if (data.connections) setConnections(data.connections);
      if (data.projects) setProjects(data.projects);
    } catch (err) { console.error("Failed to load project file:", err); }
    e.target.value = null;
  };

  const processFile = async (file) => {
    const id = Math.random().toString(36).slice(2, 9);
    const title = file.name;

    if (file.type.startsWith('text') || /\.md$|\.txt$/i.test(file.name)) {
      try {
        const text = await file.text();
        const sentences = text.replace(/\n+/g, ' ').split(/[\.\n]\s+/).map(s => s.trim()).filter(Boolean);
        const excerpts = sentences.slice(0, 4).map(s => ({ text: s }));
        const doc = { id, title, excerpts, fullText: text, type: 'text' };
        setProjects(ps => ps.map((p, idx) => idx === activeProjectIndex ? { ...p, docs: [...p.docs, doc] } : p));
        setActiveDocId(id);
      } catch (err) { console.error("Failed to process text file:", err); }
      return;
    }

    try {
      const url = URL.createObjectURL(file);
      if (!window.pdfjsLib) await new Promise(r => setTimeout(r, 1000));
      const fullText = await extractPdfText(url);
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      const doc = { id, title, url, excerpts: [], type: isPdf ? 'pdf' : 'file', fullText };
      setProjects(ps => ps.map((p, idx) => idx === activeProjectIndex ? { ...p, docs: [...p.docs, doc] } : p));
      setActiveDocId(id);
    } catch (err) { console.error(err); }
  };

  const handleFileInputChange = async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) { await processFile(f); }
    e.target.value = null;
  };

  useEffect(() => {
    if (['pen', 'highlighter', 'lasso', 'snip', 'magic-pen'].includes(tool)) {
      setSelectedIds([]);
      setEditingId(null);
    }
  }, [tool]);

  useEffect(() => {
    const loadScript = (src) => {
      if (document.querySelector(`script[src="${src}"]`)) return;
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      document.body.appendChild(script);
    };
    loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
    loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
    
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css';
    document.head.appendChild(link);
    loadScript('https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js');

  }, []);

  useEffect(() => {
    const savedData = localStorage.getItem("insight-project-v3");
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        if (data.canvasItems) setCanvasItems(data.canvasItems);
        if (data.connections) setConnections(data.connections);
      } catch (e) { console.error("Failed to load auto-save", e); }
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const data = { canvasItems, connections };
      try {
        const json = JSON.stringify(data);
        if (json.length < 4000000) localStorage.setItem("insight-project-v3", json);
      } catch (e) { console.warn("Auto-save limit reached", e); }
    }, 2000);
    return () => clearTimeout(timeout);
  }, [canvasItems, connections]);

  const scrollToSnippet = (text) => {
    if (!text) return;
    const searchSnippet = text.substring(0, 20);
    const spans = document.querySelectorAll('.pdf-text-span');
    for (const span of spans) {
      if (span.textContent.includes(searchSnippet)) {
        span.scrollIntoView({ behavior: 'smooth', block: 'center' });
        span.style.backgroundColor = 'rgba(253, 224, 71, 0.5)'; 
        setTimeout(() => span.style.backgroundColor = 'transparent', 2000);
        break;
      }
    }
  };

  const scrollToYRatio = (ratio) => {
    const container = document.getElementById('pdf-container');
    const canvas = container?.querySelector('canvas');
    if (container && canvas && ratio) {
      const targetY = ratio * canvas.height;
      container.scrollTo({ top: targetY - container.clientHeight / 3, behavior: 'smooth' });
    }
  };

  const handleTraceBack = (item) => {
    if (!showLinks || isItemDragging.current) return;
    if (item.sourceDocId !== activeDocId) return;

    if (item.sourcePage && item.sourcePage !== activePdfPage) {
      setActivePdfPage(item.sourcePage);
      setTraceTarget(item); 
    } else {
      if (item.type === 'image' && item.pdfYRatio) {
        scrollToYRatio(item.pdfYRatio);
      } else {
        scrollToSnippet(item.text);
      }
    }
  };

  useEffect(() => {
    if (traceTarget && activePdfPage === traceTarget.sourcePage) {
      setTimeout(() => {
        if (traceTarget.type === 'image' && traceTarget.pdfYRatio) {
          scrollToYRatio(traceTarget.pdfYRatio);
        } else {
          scrollToSnippet(traceTarget.text);
        }
        setTraceTarget(null);
      }, 500); 
    }
  }, [activePdfPage, traceTarget]);

  useLayoutEffect(() => {
    const calculatePreciseLinks = () => {
      if (!containerRef.current) return;
      if (!showLinks) {
        setComputedLinks([]);
        return;
      }

      const containerRect = containerRef.current.getBoundingClientRect();
      const leftPaneW = (containerRect.width * dividerX) / 100;
      const pdfContainer = document.getElementById('pdf-container');
      const pdfCanvas = pdfContainer?.querySelector('canvas');
      const pdfRect = pdfCanvas ? pdfCanvas.getBoundingClientRect() : null;
      
      const newLinks = canvasItems
        .filter(item => item.sourceDocId === activeDocId)
        .map(item => {
          let startX = leftPaneW;
          let startY = 100; 
          let foundAnchor = false;

          if (item.type === 'image' && item.pdfYRatio && pdfRect) {
             startX = leftPaneW - 20; 
             const relativeY = item.pdfYRatio * pdfRect.height;
             startY = pdfRect.top + relativeY - containerRect.top;
             
             const docPaneH = window.innerHeight;
             if (startY > 80 && startY < docPaneH - 40) {
                foundAnchor = true;
             } else {
                startY = Math.max(80, Math.min(docPaneH - 40, startY));
             }
          } else if (item.text) {
            const searchSnippet = item.text.substring(0, 20);
            const spans = document.querySelectorAll('.pdf-text-span');
            for (const span of spans) {
              if (span.textContent.includes(searchSnippet)) {
                const rect = span.getBoundingClientRect();
                startX = rect.right - containerRect.left; 
                startY = rect.top + (rect.height / 2) - containerRect.top; 
                foundAnchor = true;
                break;
              }
            }
          }

          if (!foundAnchor) {
             const noteScreenY = pan.y + (item.y * zoom);
             const noteCenterY = noteScreenY + (item.h * zoom) / 2;
             const docPaneH = window.innerHeight;
             startY = Math.max(80, Math.min(docPaneH - 40, noteCenterY));
          }

          let endX, endY;
          const noteEl = document.getElementById(`note-${item.id}`);
          if (noteEl) {
            const rect = noteEl.getBoundingClientRect();
            endX = rect.left - containerRect.left;
            endY = rect.top + (rect.height / 2) - containerRect.top;
          } else {
            endX = leftPaneW + pan.x + (item.x * zoom);
            endY = pan.y + (item.y * zoom) + (item.h * zoom) / 2;
          }

          const dist = Math.abs(endX - startX);
          const cp1 = { x: startX + dist * 0.5, y: startY };
          const cp2 = { x: endX - dist * 0.5, y: endY };
          const path = `M ${startX} ${startY} C ${cp1.x} ${cp1.y} ${cp2.x} ${cp2.y} ${endX} ${endY}`;

          return {
            id: item.id,
            path,
            startX, startY, endX, endY
          };
        });
      
      setComputedLinks(newLinks);
    };

    calculatePreciseLinks();
    
    const pdfContainer = document.getElementById('pdf-container');
    if (pdfContainer) pdfContainer.addEventListener('scroll', calculatePreciseLinks, { passive: true });
    window.addEventListener('resize', calculatePreciseLinks);
    
    return () => {
      if (pdfContainer) pdfContainer.removeEventListener('scroll', calculatePreciseLinks);
      window.removeEventListener('resize', calculatePreciseLinks);
    };
  }, [canvasItems, pan, zoom, dividerX, activeDocId, showLinks]);

  const extractPdfText = async (url) => {
    if (!window.pdfjsLib) return "";
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    try {
      const pdf = await window.pdfjsLib.getDocument(url).promise;
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(" ");
        fullText += `[Page ${i}] ${pageText}\n\n`;
      }
      return fullText;
    } catch (e) { return ""; }
  };

  async function callGemini(prompt, useSearch = false, imageBase64 = null) {
    try {
      const keyToUse = userApiKey || apiKey;
      const parts = [{ text: prompt }];
      if (imageBase64) {
        parts.push({ inlineData: { mimeType: "image/png", data: imageBase64 } });
      }

      const payload = {
        contents: [{ parts: parts }],
        generationConfig: { responseMimeType: "application/json" }
      };
      if (useSearch) {
        payload.tools = [{ google_search: {} }];
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${keyToUse}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
          if (response.status === 401) throw new Error("401 Unauthorized");
          throw new Error(`API Error: ${response.status}`);
      }
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error; // Rethrow to handle in UI
    }
  }

  async function callImagen(prompt) {
    try {
      const keyToUse = userApiKey || apiKey;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${keyToUse}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instances: [{ prompt: prompt }],
            parameters: { sampleCount: 1 }
          })
        }
      );
      if (!response.ok) {
          if (response.status === 401) throw new Error("401 Unauthorized");
          throw new Error("Imagen API Error");
      }
      const data = await response.json();
      const b64 = data.predictions?.[0]?.bytesBase64Encoded;
      return b64 ? `data:image/png;base64,${b64}` : null;
    } catch (error) {
      console.error("Imagen Error:", error);
      throw error; // Rethrow to handle in UI
    }
  }

  const deleteSelectedItems = () => {
    if (selectedIds.length === 0) return;
    setCanvasItems(prev => prev.filter(item => !selectedIds.includes(item.id)));
    setConnections(prev => prev.filter(c => !selectedIds.includes(c.from) && !selectedIds.includes(c.to)));
    setSelectedIds([]);
    setEditingId(null);
  };

  const handleChatDrop = (e) => {
    e.preventDefault();
    const rawJson = e.dataTransfer.getData('application/json');
    const rawText = e.dataTransfer.getData('text/plain');

    if (rawJson) {
      try {
        const data = JSON.parse(rawJson);
        if (data.type === 'image' && data.src) {
          setPendingChatImage(data.src);
          return;
        }
      } catch (err) { console.error("Chat Drop JSON Parse Error", err); }
    }
    
    if (rawText) {
      setGlobalChatInput(prev => {
          const space = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
          return prev + space + `"${rawText}"`;
      });
    }
  };

  const handleChatHandwritingSubmit = (base64) => {
    setIsChatHandwriting(false);
    setIsGlobalGenerating(true);
    callGemini(`Transcribe this handwritten text. Correct typos. Return strictly JSON: { "text": "..." }`, false, base64)
      .then(res => {
         if (res && res.text) {
             setGlobalChatInput(prev => (prev ? prev + " " + res.text : res.text));
         }
         setIsGlobalGenerating(false);
      })
      .catch(err => {
         console.error(err);
         setIsGlobalGenerating(false);
      });
  }

  const handleGlobalChatSend = async (overrideInput) => {
    const text = overrideInput || globalChatInput;
    if (!text.trim() && !pendingChatImage) return;
    
    const currentDoc = activeDocId ? projects[activeProjectIndex].docs.find(d => d.id === activeDocId) : null;
    
    let context = "";
    let systemPrompt = "";

    const effectiveGeminiMode = currentDoc ? 'document_context' : 'full';

    if (effectiveGeminiMode === 'document_context') {
        const docText = currentDoc.fullText || currentDoc.excerpts.map(e => e.text).join(' ');
        context = `ACTIVE DOCUMENT: ${currentDoc.title}\nCONTENT: ${docText}`;
        systemPrompt = "You are Insight, a research assistant. Answer based ONLY on the provided document content. Do not use external search.";
    } else {
        const projectContext = canvasItems.map(i => `${typeof i.text === 'string' ? i.text : 'Image Item'} (${i.type})`).join('\n');
        context = `PROJECT CONTEXT (Notes): ${projectContext}`;
        systemPrompt = "You are Gemini. Answer the query and use Google Search grounding if necessary.";
    }
    
    const fullPrompt = `${systemPrompt}\n${context}\nUSER QUERY: "${text}"\nINSTRUCTIONS: Return strictly JSON: { "answer": "..." }`;

    const imageToSend = pendingChatImage;
    const base64ToSend = imageToSend && imageToSend.startsWith('data:image') 
        ? imageToSend.split(',')[1] 
        : null;

    const userMessage = { role: 'user', text };
    if (imageToSend) {
        userMessage.type = 'image';
        userMessage.src = imageToSend;
    }

    if (!overrideInput) {
      setGlobalChatMessages(prev => [...prev, userMessage]);
      setGlobalChatInput("");
      setPendingChatImage(null); 
    }
    setIsGlobalGenerating(true);

    try {
      const isImageGen = effectiveGeminiMode === 'full' && /^(generate|create|draw|make) an? image/i.test(text);

      if (isImageGen) {
        const imgUrl = await callImagen(text);
        if (imgUrl) setGlobalChatMessages(prev => [...prev, { role: 'ai', type: 'image', src: imgUrl }]);
        else setGlobalChatMessages(prev => [...prev, { role: 'ai', text: "Image generation failed." }]);
      } else {
        const useSearch = effectiveGeminiMode === 'full';
        const result = await callGemini(fullPrompt, useSearch, base64ToSend);
        setGlobalChatMessages(prev => [...prev, { role: 'ai', text: result?.answer }]);
      }
    } catch (e) {
      const msg = e.message.includes("401") 
        ? "Error: Unauthorized (401). Please add a valid API Key in the settings above."
        : "Error connecting to AI. Please check your network or API Key.";
      setGlobalChatMessages(prev => [...prev, { role: 'ai', text: msg }]);
    }
    
    setIsGlobalGenerating(false);
  };

  const handleAutoConnect = async () => {
    if (canvasItems.length < 2) return;
    const itemsForAi = canvasItems.filter(i => i.text).map(item => ({ id: item.id, text: item.text }));
    const existingConnections = connections.map(c => ({ from: c.from, to: c.to }));
    const prompt = `Analyze notes. JSON { "connections": [ { "fromId": "...", "toId": "..." } ] }. Max 5. Existing: ${JSON.stringify(existingConnections)}. Notes: ${JSON.stringify(itemsForAi)}`;
    
    try {
        const result = await callGemini(prompt);
        if (result && result.connections) {
          const newConns = result.connections.map(c => ({
            id: Math.random().toString(36).slice(2, 9),
            from: c.fromId,
            to: c.toId,
            behavior: linkBehavior,
            stiffness: linkStiffness
          })).filter(c => canvasItems.find(i => i.id === c.from) && canvasItems.find(i => i.id === c.to));
          setConnections(prev => [...prev, ...newConns]);
        }
    } catch(e) {
        console.error("Auto Connect Error", e);
    }
  };

  const executeProjectAction = (action) => {
    if (action === 'connect') {
      handleAutoConnect();
      setGlobalChatMessages(prev => [...prev, { role: 'user', text: "Auto-connecting notes..." }, { role: 'ai', text: "Analyzing your notes and drawing connections..." }]);
    } else if (action === 'summarize') {
      setGlobalChatMessages(prev => [...prev, { role: 'user', text: "Summarize this project." }]);
      handleGlobalChatSend("Summarize the key themes in my current project notes.");
    } else if (action === 'gaps') {
      setGlobalChatMessages(prev => [...prev, { role: 'user', text: "Find gaps in my research." }]);
      handleGlobalChatSend("Identify what is missing or contradictory in my current notes.");
    }
  };

  function getBorderPoint(item, tx, ty) {
    const cx = item.x + item.w / 2, cy = item.y + item.h / 2;
    const dx = tx - cx, dy = ty - cy;
    if (dx === 0 && dy === 0) return { x: cx, y: cy };
    const hw = item.w / 2, hh = item.h / 2;
    const sx = Math.abs(dx) < 1e-9 ? Infinity : hw / Math.abs(dx);
    const sy = Math.abs(dy) < 1e-9 ? Infinity : hh / Math.abs(dy);
    const t = Math.min(sx, sy);
    return { x: cx + dx * t, y: cy + dy * t };
  }

  function findItemAt(x, y) {
    return canvasItems.find(it => x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) || null;
  }

  function findItemNear(x, y, tol) { 
    const exact = findItemAt(x, y); 
    if (exact) return exact; 
    
    for (const it of canvasItems) { 
      if (x >= it.x - tol && x <= it.x + it.w + tol && 
          y >= it.y - tol && y <= it.y + it.h + tol) {
        return it; 
      } 
    } 
    return null; 
  }

  function toLocal(e) {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left - panRef.current.x) / zoom,
      y: (e.clientY - rect.top - panRef.current.y) / zoom
    };
  }

  const updateNodeText = (id, text) => {
    setCanvasItems(items => items.map(i => i.id === id ? { ...i, text } : i));
  };

  const handleSelection = (ids) => {
    setSelectedIds(ids);
    if (ids.length === 1) {
      const item = canvasItems.find(i => i.id === ids[0]);
      if (item && item.sourceDocId) {
        if (item.sourcePage) {
           setActivePdfPage(item.sourcePage);
        }
        setPdfHighlight(item.text);
      } else { setPdfHighlight(null); }
    } else { setPdfHighlight(null); }
  };

  const handleFontSizeChange = () => {
      // Cycle: 14 -> 16 -> 18 -> 20 -> 14
      const nextSize = defaultFontSize >= 20 ? 14 : defaultFontSize + 2;
      setDefaultFontSize(nextSize);

      if (selectedIds.length === 1) {
          const id = selectedIds[0];
          setCanvasItems(items => items.map(it => {
              if (it.id === id) {
                  const newHeight = estimateHeight(it.text, nextSize, it.w);
                  return { ...it, fontSize: nextSize, h: newHeight };
              }
              return it;
          }));
      }
  };

  function onCanvasPointerDown(e) {
    if (e.button !== 0) return;
    const p = toLocal(e);

    if (editingId && tool !== 'select') setEditingId(null);

    if (tool === 'lasso' || tool === 'snip') {
      try { e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId); } catch (err) {}
      
      if (tool === 'lasso') {
        setLassoPoints([p]); 
      } else if (tool === 'snip') {
        selectionRef.current = { startX: p.x, startY: p.y };
        setSelectionRect({ x: p.x, y: p.y, w: 0, h: 0 });
      }
      handleSelection([]);
      return;
    }

    if (tool === 'pen' || tool === 'highlighter' || tool === 'magic-pen') {
      try { e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId); } catch (err) {}
      
      const isHighlighter = tool === 'highlighter';
      const isMagic = tool === 'magic-pen';
      
      const stroke = { 
          id: Math.random().toString(36).slice(2, 9), 
          color: isMagic ? '#9333ea' : (isHighlighter ? '#facc15' : penColor), 
          width: isMagic ? 4 : (isHighlighter ? 12 : penWidth), 
          opacity: isHighlighter ? 0.5 : 1.0, 
          points: [p] 
      };
      setCurrentStroke(stroke); 
      return;
    }

    // ERASER LOGIC START
    if (tool === 'eraser') {
      setIsDrawing(true);
      try { e.target.setPointerCapture(e.pointerId); } catch(err){}
      // Immediate erase at start point
      setStrokes(prev => prev.filter(s => {
          return !s.points.some(pt => Math.hypot(pt.x - p.x, pt.y - p.y) < 10);
      }));
      return;
    }
    // ERASER LOGIC END

    if (tool === 'pan') {
      panPointer.current.down = true;
      panPointer.current.start = { x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y };
      return;
    }

    if (tool === 'select') {
      const hit = findItemAt(p.x, p.y);
      if (!hit) {
        selectionRef.current = { startX: p.x, startY: p.y };
        setSelectionRect({ x: p.x, y: p.y, w: 0, h: 0 });
        setSelectedIds([]);
        setEditingId(null);
      } else {
        setSelectedIds([hit.id]);
        // Also update defaultFontSize to match selection if possible
        if (hit.fontSize) setDefaultFontSize(hit.fontSize);
      }
    }
  }

  function onCanvasPointerMove(e) {
    const p = toLocal(e);

    if (tool === 'lasso' && lassoPoints) { setLassoPoints(pts => [...pts, p]); return; }
    
    if (tool === 'snip' && selectionRef.current) {
      const s = selectionRef.current;
      const x = Math.min(s.startX, p.x);
      const y = Math.min(s.startY, p.y);
      const w = Math.abs(p.x - s.startX);
      const h = Math.abs(p.y - s.startY);
      setSelectionRect({ x, y, w, h });
      return;
    }

    if ((tool === 'pen' || tool === 'highlighter' || tool === 'magic-pen') && currentStroke) {
      setCurrentStroke(cs => cs ? { ...cs, points: [...cs.points, p] } : cs);
      return;
    }

    // ERASER MOVE LOGIC
    if (tool === 'eraser' && isDrawing) {
       setStrokes(prev => prev.filter(s => {
          return !s.points.some(pt => Math.hypot(pt.x - p.x, pt.y - p.y) < 10);
       }));
       return;
    }

    if (tool === 'pan' && panPointer.current.down) {
      setPan({ x: e.clientX - panPointer.current.start.x, y: e.clientY - panPointer.current.start.y });
      return;
    }
    if (tool === 'select' && selectionRef.current) {
      const s = selectionRef.current;
      const x = Math.min(s.startX, p.x);
      const y = Math.min(s.startY, p.y);
      const w = Math.abs(p.x - s.startX);
      const h = Math.abs(p.y - s.startY);
      setSelectionRect({ x, y, w, h });
      return;
    }
  }

  function onCanvasPointerUp(e) {
    const p = toLocal(e);

    if (tool === 'lasso' && lassoPoints) {
      const ids = [];
      if (lassoPoints.length > 2) {
        canvasItems.forEach(item => {
          const center = { x: item.x + item.w / 2, y: item.y + item.h / 2 };
          if (isPointInPolygon(center, lassoPoints)) { ids.push(item.id); }
        });
      }
      setSelectedIds(ids); setLassoPoints(null); return;
    }
    
    if (tool === 'snip' && selectionRect) {
      const rect = selectionRect;
      const found = canvasItems.filter(it => !(it.x + it.w < rect.x || it.x > rect.x + rect.w || it.y + it.h < rect.y || it.y > rect.y + rect.h));
      setSelectedIds(found.map(f => f.id));
      setSelectionRect(null);
      selectionRef.current = null;
      return;
    }

    if ((tool === 'pen' || tool === 'highlighter' || tool === 'magic-pen') && currentStroke) {
        if (tool === 'magic-pen') {
            const points = currentStroke.points;
            if (points.length > 5) { // Lowered threshold for better responsiveness
                let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                points.forEach(pt => {
                    minX = Math.min(minX, pt.x);
                    minY = Math.min(minY, pt.y);
                    maxX = Math.max(maxX, pt.x);
                    maxY = Math.max(maxY, pt.y);
                });
                
                const width = Math.max(100, maxX - minX + 20); 
                const height = Math.max(60, maxY - minY + 20);
                const noteId = Math.random().toString(36).slice(2, 9);
                
                const newNote = {
                    id: noteId,
                    x: minX,
                    y: minY,
                    w: width,
                    h: height,
                    text: "✨ Converting...", 
                    type: 'idea',
                    fontSize: defaultFontSize
                };
                setCanvasItems(prev => [...prev, newNote]);

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, width, height);
                ctx.strokeStyle = 'black'; 
                ctx.lineWidth = 4; 
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                
                ctx.beginPath();
                points.forEach((p, i) => {
                    const x = p.x - minX + 10; 
                    const y = p.y - minY + 10;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.stroke();
                
                const base64Image = canvas.toDataURL('image/png').split(',')[1];
                
                callGemini(`Read this handwritten text. Correct typos. Return strictly JSON: { "text": "..." }`, false, base64Image)
                  .then(res => {
                      setCanvasItems(prev => prev.map(item => 
                         item.id === noteId ? { ...item, text: res?.text || "Could not read." } : item
                     ));
                  })
                  .catch(() => {
                      setCanvasItems(prev => prev.map(item => 
                         item.id === noteId ? { ...item, text: "Error converting text." } : item
                     ));
                  });
            }
            setCurrentStroke(null);
            return;
        }

        if (currentStroke.points.length > 2) {
            const startP = currentStroke.points[0];
            const endP = currentStroke.points[currentStroke.points.length - 1];
            const startNode = findItemNear(startP.x, startP.y, 25);
            const endNode = findItemNear(endP.x, endP.y, 25);
            
            if (startNode && endNode && startNode.id !== endNode.id) {
                setConnections(c => [...c, { 
                    id: Math.random().toString(36).slice(2,9), 
                    from: startNode.id, 
                    to: endNode.id, 
                    behavior: linkBehavior, 
                    stiffness: linkStiffness 
                }]);
                setCurrentStroke(null);
                return;
            }
        }

        setStrokes(s => [...s, currentStroke]);
        setCurrentStroke(null); 
        return;
    }

    // ERASER END
    if (tool === 'eraser') {
      setIsDrawing(false);
      try { e.target.releasePointerCapture(e.pointerId); } catch(err){}
      return;
    }

    if (tool === 'pan') { panPointer.current.down = false; return; }

    if (tool === 'select' && selectionRect) {
      const rect = selectionRect;
      const found = canvasItems.filter(it => !(it.x + it.w < rect.x || it.x > rect.x + rect.w || it.y + it.h < rect.y || it.y > rect.y + rect.h));
      setSelectedIds(found.map(f => f.id));
      setSelectionRect(null);
      selectionRef.current = null;
      return;
    }
  }

  function onItemPointerDown(e, item) {
    isItemDragging.current = false;
    if (tool === 'pen' || tool === 'highlighter' || tool === 'lasso' || tool === 'snip' || tool === 'magic-pen' || tool === 'eraser') return;

    if (editingId === item.id) return;
    e.stopPropagation();
    handleSelection([item.id]);

    if (tool === 'pan') return;

    const start = { sx: e.clientX, sy: e.clientY };
    const movingIds = (e.shiftKey || e.ctrlKey || e.metaKey) || selectedIds.includes(item.id) ? (selectedIds.includes(item.id) ? [...selectedIds] : [item.id]) : [item.id];

    function onMove(ev) {
      if (Math.abs(ev.clientX - start.sx) > 3 || Math.abs(ev.clientY - start.sy) > 3) {
        isItemDragging.current = true;
      }
      
      const dx = (ev.clientX - start.sx) / zoom;
      const dy = (ev.clientY - start.sy) / zoom;
      setCanvasItems(s => s.map(it => movingIds.includes(it.id) ? { ...it, x: it.x + dx, y: it.y + dy } : it));
      start.sx = ev.clientX;
      start.sy = ev.clientY;
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function clearCanvas() {
    setCanvasItems([]); setConnections([]); setSelectedIds([]);
    setStrokes([]); setCurrentStroke(null);
  }

  function strokeToPath(points) {
    if (!points || points.length === 0) return "";
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }

  const onDrop = (e) => {
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;
    const rawJson = e.dataTransfer.getData('application/json');

    if (rawJson) {
      try {
        const data = JSON.parse(rawJson);
        if (data.type === 'image') {
          const scale = data.w > 400 ? 400 / data.w : 1;
          const item = { 
            id: Math.random().toString(36).slice(2, 9), 
            x, y, w: data.w * scale, h: data.h * scale, 
            image: data.src, 
            type: 'image',
            sourceDocId: data.sourceDocId,
            originalCutoutId: data.originalCutoutId,
            sourcePage: data.sourcePage,
            pdfYRatio: data.pdfYRatio
          };
          setCanvasItems(s => [...s, item]);
          return;
        }
      } catch (err) { console.error("Failed to parse dropped JSON:", err); }
    }

    const sourceData = e.dataTransfer.getData('application/insight-source');
    const rawText = e.dataTransfer.getData('text/plain');

    if (rawText) {
      const sourceInfo = sourceData ? JSON.parse(sourceData) : {};
      const estHeight = estimateHeight(rawText, defaultFontSize, 260);
      const item = { 
        id: Math.random().toString(36).slice(2, 9), 
        x, y, w: 260, h: estHeight, text: rawText, 
        type: 'concept', sourceDocId: sourceInfo.docId, sourcePage: sourceInfo.page,
        fontSize: defaultFontSize
      };
      setCanvasItems(s => [...s, item]);
    }
  };

  let tempConnPath = null;
  if (connectState.current.drawing) {
    const from = canvasItems.find(it => it.id === connectState.current.fromId);
    if (from) {
      const s = getBorderPoint(from, connectState.current.tempPos.x, connectState.current.tempPos.y);
      const e = connectState.current.tempPos;
      const dx = e.x - s.x, dy = e.y - s.y;
      const cp1 = { x: s.x + dx * 0.5, y: s.y };
      const cp2 = { x: e.x - dx * 0.5, y: e.y };
      tempConnPath = `M ${s.x} ${s.y} C ${cp1.x} ${cp1.y} ${cp2.x} ${cp2.y} ${e.x} ${e.y}`;
    }
  }

  const activeDoc = projects[activeProjectIndex].docs.find(d => d.id === activeDocId);

  const ToolBtn = ({ id, icon: Icon, title, onClick }) => (
    <button onClick={onClick} className={`p-3 rounded-full transition-all duration-300 group ${tool === id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-300 scale-110' : 'text-slate-500 hover:bg-white hover:shadow-md'}`} title={title}>
      <Icon className="w-5 h-5" />
      {tool === id && <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-white rounded-full opacity-50"></span>}
    </button>
  );
  
  const isDrawingToolActive = tool === 'pen' || tool === 'highlighter';

  const handlePenGroupClick = () => {
    if (tool === 'pen') {
        setTool('highlighter');
    } else if (tool === 'highlighter') {
        setTool('pen');
    } else {
        setTool('pen');
    }
  };

  const handleDocChatToggle = () => {
      setIsDocChatOpen(prev => !prev);
      if (!isDocChatOpen) {
          setGlobalChatMessages([]); 
      }
  }

  // Vertical Navigation Bar Component for Left Pane
  const LeftNavRail = () => (
      <div className="w-16 bg-white/80 backdrop-blur-md border-r border-slate-200/60 flex flex-col items-center py-6 gap-6 z-20 shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
          <button onClick={() => { setLeftTab('library'); setActiveDocId(null); setIsDocChatOpen(false); }} className={`p-3 rounded-2xl transition-all duration-300 ${leftTab === 'library' && !activeDocId ? 'bg-indigo-50 shadow-inner text-indigo-600 ring-1 ring-indigo-100' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`} title="Library">
              <Library className="w-6 h-6" />
          </button>
          <button onClick={() => { setLeftTab('browser'); setActiveDocId(null); setIsDocChatOpen(false); }} className={`p-3 rounded-2xl transition-all duration-300 ${leftTab === 'browser' && !activeDocId ? 'bg-indigo-50 shadow-inner text-indigo-600 ring-1 ring-indigo-100' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`} title="Wiki Browser">
              <Globe className="w-6 h-6" />
          </button>
          <button onClick={() => { setLeftTab('gemini'); setActiveDocId(null); setIsDocChatOpen(false); }} className={`p-3 rounded-2xl transition-all duration-300 ${leftTab === 'gemini' && !activeDocId ? 'bg-indigo-50 shadow-inner text-indigo-600 ring-1 ring-indigo-100' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`} title="Gemini Assistant">
              <Sparkles className="w-6 h-6" />
          </button>
          
          <div className="flex-1"></div>
          
          <div className="w-8 h-px bg-slate-200"></div>
          <button onClick={saveToFile} className="p-3 rounded-2xl text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors" title="Save Project"><Save className="w-5 h-5" /></button>
          <button onClick={() => loadFromFileRef.current.click()} className="p-3 rounded-2xl text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors" title="Open Project"><FolderOpen className="w-5 h-5" /></button>
          <button onClick={() => fileInputRef.current.click()} className="p-3 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all transform hover:-translate-y-0.5" title="Add Document"><Plus className="w-5 h-5" /></button>
          
          <input ref={loadFromFileRef} type="file" accept=".insight" style={{ display: 'none' }} onChange={handleLoadFile} />
          <input ref={fileInputRef} type="file" accept=".pdf,.txt,.md,.text" style={{ display: 'none' }} multiple onChange={handleFileInputChange} />
      </div>
  );

  return (
    <div ref={containerRef} className="h-screen w-full flex bg-gradient-to-br from-slate-50 to-indigo-50/30 font-sans selection:bg-indigo-100 selection:text-indigo-900 relative">
      <style>{`.toolBtn:active{transform: scale(.95)}`}</style>
      
      <IOSInstallPrompt />

      {/* Global Connection Layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible filter drop-shadow-sm">
        {computedLinks.map(link => (
          <g key={link.id}>
            <path 
              d={link.path} 
              fill="none" 
              stroke={selectedIds.includes(link.id) || hoveredItemId === link.id ? "#a855f7" : "rgba(168, 85, 247, 0.3)"}
              strokeWidth={selectedIds.includes(link.id) || hoveredItemId === link.id ? "3" : "2"}
              strokeLinecap="round"
              className="transition-all duration-300 ease-in-out"
              strokeDasharray={selectedIds.includes(link.id) ? "none" : "4 4"}
            />
            {(selectedIds.includes(link.id) || hoveredItemId === link.id) && (
              <>
                <circle cx={link.startX} cy={link.startY} r="4" fill="#a855f7" className="animate-pulse" />
                <circle cx={link.endX} cy={link.endY} r="4" fill="#a855f7" className="animate-pulse" />
              </>
            )}
          </g>
        ))}
      </svg>

      {/* LEFT PANE CONTAINER */}
      <div style={{ width: `${dividerX}%` }} className="flex flex-row bg-white/40 backdrop-blur-xl shrink-0 h-full relative z-10 shadow-2xl shadow-slate-200/50 transition-all duration-100 border-r border-white/20">
        
        {/* 1. VERTICAL NAVIGATION RAIL */}
        <LeftNavRail />

        {/* 2. LEFT CONTENT AREA (Library / Browser / Gemini / Active Doc) */}
        <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-white/60">
            
            {/* Header Area (Only needed for active doc title or specific view titles) */}
            <div className="h-16 px-6 border-b border-slate-200/50 flex items-center justify-between shrink-0 bg-white/50 backdrop-blur-sm z-20">
                {activeDocId ? (
                    <div className="flex items-center gap-3 overflow-hidden flex-1">
                        <button onClick={() => { setActiveDocId(null); setLeftTab('library'); setIsDocChatOpen(false); }} className="p-2 rounded-full hover:bg-white text-slate-500 transition-colors shadow-sm ring-1 ring-slate-100">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div className="flex items-center gap-2 overflow-hidden flex-1">
                             <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-600"><FileText className="w-4 h-4 shrink-0" /></div>
                             <h3 className="text-base font-semibold text-slate-800 truncate tracking-tight" title={activeDoc?.title}>{activeDoc?.title}</h3>
                        </div>
                        
                        {/* GEMINI DOCUMENT CHAT TOGGLE */}
                        <button 
                            onClick={handleDocChatToggle} 
                            className={`py-1.5 px-4 rounded-full text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${isDocChatOpen ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'}`}
                        >
                            <Sparkles className="w-3.5 h-3.5" /> 
                            {isDocChatOpen ? 'Close Chat' : 'Ask Gemini'}
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-3 text-slate-800 text-lg font-bold tracking-tight">
                        {leftTab === 'library' && <> <Library className="w-5 h-5 text-indigo-500" /> Library </>}
                        {leftTab === 'browser' && <> <Globe className="w-5 h-5 text-indigo-500" /> Web Browser </>}
                        {leftTab === 'gemini' && <> <Sparkles className="w-5 h-5 text-indigo-500" /> Gemini Assistant </>}
                    </div>
                )}
            </div>

            {/* Main Content View */}
            <div className="flex-1 overflow-hidden relative flex flex-col">
                
                {/* A. ACTIVE DOCUMENT VIEW */}
                {activeDocId && activeDoc ? (
                  <div className="flex-1 flex flex-col h-full relative">
                        {/* PDF Viewer takes available space */}
                        <div className={`flex-1 relative w-full ${draggingDivider ? 'pointer-events-none' : ""}`}>
                            {activeDoc.type === 'pdf' ? (
                                <PdfViewer 
                                    url={activeDoc.url} 
                                    page={activePdfPage} 
                                    onPageChange={setActivePdfPage} 
                                    highlightText={pdfHighlight} 
                                    sourceData={{ docId: activeDoc.id }}
                                    showLinks={showLinks}
                                    onToggleLinks={setShowLinks}
                                />
                            ) : (
                                <div className="p-10 h-full overflow-auto prose prose-lg max-w-none select-text font-serif leading-loose text-slate-700">
                                    {String(activeDoc.fullText)}
                                </div>
                            )}
                        </div>

                        {/* DOCUMENT CHAT PANEL (Split View at Bottom) */}
                        {isDocChatOpen && (
                            <div 
                                className="h-96 border-t border-slate-200/60 bg-white/80 backdrop-blur-xl flex flex-col shrink-0 animate-in slide-in-from-bottom duration-300 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-30"
                                onDrop={handleChatDrop} 
                                onDragOver={(e) => e.preventDefault()}
                            >
                                <div className="flex items-center justify-between px-4 py-3 bg-white/50 border-b border-slate-100">
                                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-2"><Sparkles className="w-3 h-3" /> Document Assistant</span>
                                    <button onClick={() => setIsDocChatOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition-colors"><X className="w-4 h-4 text-slate-400 hover:text-slate-600" /></button>
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                                    {globalChatMessages.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                                            <MessageSquare className="w-8 h-8 opacity-20" />
                                            <p className="text-sm font-medium">Ask questions about this document.</p>
                                        </div>
                                    ) : (
                                        globalChatMessages.map((msg, idx) => <RichMessage key={idx} msg={msg} />)
                                    )}
                                    {isGlobalGenerating && <div className="text-xs text-indigo-500 font-medium animate-pulse pl-2">Thinking...</div>}
                                </div>
                                {/* Image Preview */}
                                {pendingChatImage && (
                                    <div className="mx-4 mt-2 p-2 bg-white/80 border border-indigo-100 rounded-xl flex justify-between items-center shadow-sm">
                                        <span className="text-xs text-indigo-600 truncate max-w-[150px] font-medium flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500"></span> Image attached</span>
                                        <button onClick={() => setPendingChatImage(null)}><X className="w-4 h-4 text-slate-400 hover:text-red-500" /></button>
                                    </div>
                                )}
                                <div className="p-4 bg-white/50 border-t border-slate-100 flex flex-col gap-2">
                                    {isChatHandwriting ? (
                                        <HandwritingInput onComplete={handleChatHandwritingSubmit} onCancel={() => setIsChatHandwriting(false)} />
                                    ) : (
                                        <div className="flex gap-2 items-center p-1 bg-white border border-slate-200 rounded-full shadow-sm focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-300 transition-all">
                                            <input 
                                                className="flex-1 bg-transparent border-none rounded-full px-4 py-2 text-sm focus:ring-0 placeholder:text-slate-400" 
                                                placeholder="Ask a question..."
                                                value={globalChatInput}
                                                onChange={e => setGlobalChatInput(e.target.value)} 
                                                onKeyDown={e => e.key === 'Enter' && handleGlobalChatSend()}
                                            />
                                            <button onClick={() => setIsChatHandwriting(true)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors" title="Handwriting Input"><Pen className="w-4 h-4" /></button>
                                            <button onClick={() => handleGlobalChatSend()} disabled={isGlobalGenerating} className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 m-1"><Send className="w-4 h-4" /></button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                  </div>
                ) : (
                /* B. TAB CONTENT (Library / Browser / Global Gemini) */
                <>
                    {leftTab === 'library' && (
                        <div className="absolute inset-0 p-8 space-y-4 overflow-auto scrollbar-thin bg-slate-50/50">
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            {projects[activeProjectIndex].docs.map(d => (
                                <div key={d.id} onClick={() => setActiveDocId(d.id)} className="group p-5 rounded-2xl bg-white border border-slate-200/60 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-indigo-200 transition-all cursor-pointer relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-50 to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                                    <div className="font-bold text-slate-800 mb-3 flex items-center gap-3 relative z-10"><div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><FileText className="w-5 h-5" /></div> {d.title}</div>
                                    <div className="space-y-2 relative z-10">{(d.excerpts || []).slice(0, 2).map((ex, i) => 
                                        <div key={i} className="text-xs p-2 rounded-lg bg-slate-50 text-slate-600 truncate border border-slate-100 flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-slate-400"></div>{typeof ex.text === 'string' ? ex.text : "Excerpt"}</div>)}</div>
                                </div>
                            ))}
                            </div>
                        </div>
                    )}

                    {leftTab === 'browser' && (
                        <div className="absolute inset-0"><WebBrowser /></div>
                    )}

                    {leftTab === 'gemini' && (
                        <div 
                          className="absolute inset-0 flex flex-col bg-slate-50/30"
                          onDrop={handleChatDrop} 
                          onDragOver={(e) => e.preventDefault()}
                        >
                          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-center shrink-0 bg-white/60 backdrop-blur-sm">
                            <div className="flex bg-slate-100 p-1 rounded-xl">
                              {/* Simplified button view based on context */}
                              <div className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all bg-white shadow-sm text-indigo-600 uppercase tracking-wide`}>
                                      Project Assistant
                              </div>
                            </div>
                          </div>
                          
                          {/* API Key Input Toggle */}
                          <div className="px-6 py-2 border-b border-slate-100 bg-white/40 backdrop-blur-sm">
                              <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-500 cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => setShowSettings(!showSettings)}>
                                  <Settings className="w-3 h-3" />
                                  <span>API Configuration</span>
                              </div>
                              {showSettings && (
                                  <input 
                                      type="password" 
                                      className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl mb-2 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all" 
                                      placeholder="Paste Gemini API Key here if needed..."
                                      value={userApiKey}
                                      onChange={e => setUserApiKey(e.target.value)}
                                  />
                              )}
                          </div>

                          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
                            {globalChatMessages.length === 0 && (
                              <div className="text-center text-slate-400 mt-16 px-6">
                                <div className="bg-gradient-to-tr from-indigo-100 to-violet-100 w-20 h-20 rounded-3xl rotate-3 flex items-center justify-center mx-auto mb-6 text-indigo-600 shadow-xl shadow-indigo-100"><Sparkles className="w-10 h-10" /></div>
                                <h4 className="font-bold text-slate-800 text-lg mb-2">Project Assistant</h4>
                                <p className="text-sm max-w-xs mx-auto mb-8 text-slate-500 leading-relaxed">I can analyze your canvas, find connections, and help with research.</p>
                                  <div className="flex flex-col gap-3 max-w-xs mx-auto">
                                    <button onClick={() => executeProjectAction('connect')} className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all shadow-sm flex items-center justify-center gap-3 group"><LinkIcon className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" /> Auto-Connect Notes</button>
                                    <button onClick={() => executeProjectAction('summarize')} className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all shadow-sm flex items-center justify-center gap-3 group"><Type className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" /> Summarize Project</button>
                                    <button onClick={() => executeProjectAction('gaps')} className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all shadow-sm flex items-center justify-center gap-3 group"><Search className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" /> Find Research Gaps</button>
                                  </div>
                              </div>
                            )}
                            {globalChatMessages.map((msg, idx) => <RichMessage key={idx} msg={msg} />)}
                            {isGlobalGenerating && <div className="text-xs text-indigo-500 font-medium animate-pulse pl-4">Thinking...</div>}
                          </div>
                          {/* Image Preview for Main Chat */}
                          {pendingChatImage && (
                            <div className="mx-4 mt-2 p-2 bg-white border border-indigo-100 rounded-xl flex items-center justify-between shadow-sm">
                              <img src={pendingChatImage} className="h-12 w-auto rounded-lg border border-slate-200" alt="Context" />
                              <button onClick={() => setPendingChatImage(null)} className="text-slate-400 hover:text-rose-500"><X className="w-4 h-4" /></button>
                            </div>
                          )}
                          <div className="p-4 bg-white/60 backdrop-blur-md border-t border-slate-100 flex flex-col gap-2">
                            {isChatHandwriting ? (
                                <HandwritingInput onComplete={handleChatHandwritingSubmit} onCancel={() => setIsChatHandwriting(false)} />
                            ) : (
                                <div className="flex gap-2 items-center p-1.5 bg-white border border-slate-200 rounded-full shadow-sm focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-300 transition-all">
                                    <input className="flex-1 bg-transparent border-none rounded-full px-4 py-2 text-sm focus:ring-0 placeholder:text-slate-400" placeholder={`Ask Gemini anything...`} value={globalChatInput} onChange={e => setGlobalChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleGlobalChatSend()} />
                                    <button onClick={() => setIsChatHandwriting(true)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors" title="Handwriting Input"><Pen className="w-4 h-4" /></button>
                                    <button onClick={() => handleGlobalChatSend()} disabled={isGlobalGenerating} className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"><Send className="w-4 h-4" /></button>
                                </div>
                            )}
                          </div>
                        </div>
                    )}
                </>
                )}
            </div>
        </div>
      </div>

      {/* Resizer */}
      <div 
        className="relative w-4 z-20 group -ml-2 cursor-col-resize flex items-center justify-center" 
        onMouseDown={() => setDraggingDivider(true)}
      >
        <div className="w-px h-full bg-slate-200/50 group-hover:bg-indigo-400 transition-colors delay-75 shadow-[0_0_10px_rgba(0,0,0,0.1)]"></div>
      </div>
      
      {/* Global Divider Drag Event */}
      {draggingDivider && (
        <div 
          className="fixed inset-0 z-50 cursor-col-resize"
          onMouseMove={(e) => {
             const pct = (e.clientX / window.innerWidth) * 100;
             setDividerX(Math.max(20, Math.min(80, pct)));
          }}
          onMouseUp={() => setDraggingDivider(false)}
        />
      )}

      {/* RIGHT CANVAS */}
      <div className="flex-1 relative flex flex-col h-full overflow-hidden bg-slate-50/50">
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-[60]">
          <div className="flex items-center gap-1 p-2 bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-full ring-1 ring-black/5 transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:bg-white/90">
            <button onClick={() => { 
              const id = Math.random().toString(36).slice(2, 9); 
              const n = { id, x: (100 - pan.x) / zoom, y: (100 - pan.y) / zoom, w: 260, h: estimateHeight('New note', defaultFontSize, 260), text: 'New note', type: 'question', fontSize: defaultFontSize };
              setCanvasItems(s => [...s, n]); setSelectedIds([id]); setEditingId(id); 
            }} className="p-3 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all transform hover:scale-105"><Plus className="w-5 h-5" /></button>
            
            <div className="w-px h-8 bg-slate-200 mx-2"></div>
            
            <ToolBtn id="pan" icon={Hand} title="Pan" onClick={() => setTool('pan')} />
            <ToolBtn id="select" icon={MousePointer2} title="Box Select" onClick={() => setTool('select')} />
            <ToolBtn id="lasso" icon={Scissors} title="Lasso Select" onClick={() => setTool('lasso')} />
            <button onClick={handleFontSizeChange} className="p-3 rounded-full transition-all duration-200 group text-slate-500 hover:bg-white hover:shadow-md relative" title={`Text Size: ${defaultFontSize}px (Click to Cycle & Auto-Fit)`}>
                <Type className="w-5 h-5" />
                <span className="absolute -bottom-1 right-0 text-[9px] font-bold bg-slate-200 text-slate-700 rounded-full px-1 py-0.5">{defaultFontSize}</span>
            </button>
            
            <div className="w-px h-8 bg-slate-200 mx-2"></div>
            
            {/* --- GROUP 1: DRAWING (PEN / HIGHLIGHTER) --- */}
            <button 
              onClick={handlePenGroupClick} 
              className={`p-3 rounded-full transition-all duration-300 group relative ${
                isDrawingToolActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-300 scale-110' : 'text-slate-500 hover:bg-white hover:shadow-md'
              }`} 
              title={isDrawingToolActive ? `Drawing (${tool})` : 'Pen / Highlighter'}
            >
              <Pen className="w-5 h-5" />
              {tool === 'highlighter' && <span className="absolute top-0 right-0 w-3 h-3 bg-yellow-400 border-2 border-white rounded-full"></span>}
            </button>
            
            {/* Color/Width picker for Pen. Only affects 'pen' mode, not 'highlighter' mode */}
            <div className="flex flex-col gap-1 mx-2">
              <input type="color" value={penColor} onChange={(e) => setPenColor(e.target.value)} className="w-6 h-6 rounded-full border-2 border-white shadow-sm cursor-pointer overflow-hidden p-0 ring-1 ring-slate-200" />
              <div className="w-6 h-1 bg-slate-200 rounded-full overflow-hidden">
                <div style={{ width: `${penWidth * 10}%` }} className="h-full bg-slate-400"></div>
              </div>
            </div>
            
            <div className="w-px h-8 bg-slate-200 mx-2"></div>

            {/* --- GROUP 2: MAGIC PEN --- */}
            <button 
              onClick={() => setTool(tool === 'magic-pen' ? 'pan' : 'magic-pen')}
              className={`p-3 rounded-full transition-all duration-300 group relative ${
                tool === 'magic-pen' ? 'bg-violet-600 text-white shadow-lg shadow-violet-300 scale-110' : 'text-slate-500 hover:bg-white hover:shadow-md'
              }`} 
              title="Magic Pen: Turn Handwriting to Text"
            >
              <Wand2 className="w-5 h-5" />
            </button>

            {/* --- GROUP 3: ERASER --- */}
            <button 
              onClick={() => setTool('eraser')} 
              className={`p-3 rounded-full transition-all duration-300 group relative ${
                tool === 'eraser' ? 'bg-rose-500 text-white shadow-lg shadow-rose-200 scale-110' : 'text-slate-500 hover:bg-white hover:shadow-md'
              }`} 
              title="Eraser"
            >
              <Eraser className="w-5 h-5" />
            </button>
            
            <div className="w-px h-8 bg-slate-200 mx-2"></div>
            
            <button onClick={() => deleteSelectedItems()} className={`p-3 rounded-full transition-all duration-200 hover:bg-rose-50 hover:text-rose-600 ${selectedIds.length > 0 ? 'text-rose-500' : 'text-slate-300'}`} title="Delete"><Trash2 className="w-5 h-5" /></button>
          </div>
        </div>

        <div 
          className="flex-1 relative overflow-hidden bg-slate-50 [background-image:radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]" 
          ref={canvasRef}
          onDrop={onDrop} 
          onDragOver={(e) => e.preventDefault()}
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={onCanvasPointerUp}
          style={{ touchAction: 'none' }}
        >
          {/* Z-Layer 2: Standard Manual Connections */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 filter drop-shadow-sm">
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {connections.map(c => {
                const a = canvasItems.find(it => it.id === c.from);
                const b = canvasItems.find(it => it.id === c.to);
                if (!a || !b) return null;
                const p1 = getBorderPoint(a, b.x + b.w/2, b.y + b.h/2);
                const p2 = getBorderPoint(b, a.x + a.w/2, a.y + a.h/2);
                
                const dx = p2.x - p1.x, dy = p2.y - p1.y;
                const cp1 = { x: p1.x + dx * 0.5, y: p1.y };
                const cp2 = { x: p2.x - dx * 0.5, y: p2.y };
                const d = `M ${p1.x} ${p1.y} C ${cp1.x} ${cp1.y} ${cp2.x} ${cp2.y} ${p2.x} ${p2.y}`;
                return <path key={c.id} d={d} fill="none" stroke="#ef4444" strokeWidth={2} strokeOpacity={0.6} />;
              })}
              {tempConnPath && (
                 <path d={tempConnPath} stroke="#ef4444" strokeDasharray="5,5" fill="none" strokeWidth={2} strokeOpacity={0.6} />
              )}
            </g>
          </svg>

          {/* Z-Layer 3: Notes (HTML Elements) */}
          <div className="absolute inset-0 pointer-events-none z-20">
            {canvasItems.map(it => (
              <div
                key={it.id}
                id={`note-${it.id}`}
                className="absolute transition-all duration-300 ease-out"
                style={{
                  transform: `translate(${pan.x + it.x * zoom}px, ${pan.y + it.y * zoom}px)`,
                  width: `${it.w * zoom}px`,
                  height: `${it.h * zoom}px`,
                  // Allow pointer events for drawing/snip tools to click notes
                  pointerEvents: (tool === 'pan' || tool === 'lasso' || tool === 'snip' || tool === 'pen' || tool === 'highlighter' || tool === 'magic-pen' || tool === 'eraser') ? 'auto' : 'auto'
                }}
                onPointerDown={(e) => { if (tool !== 'lasso' && tool !== 'snip' && tool !== 'pen' && tool !== 'highlighter' && tool !== 'magic-pen' && tool !== 'eraser') { onItemPointerDown(e, it); } else if (tool === 'select') { onItemPointerDown(e, it); } }}
                onClick={() => handleTraceBack(it)}
                onDoubleClick={(e) => { e.stopPropagation(); setEditingId(it.id); }}
                onPointerEnter={() => setHoveredItemId(it.id)}
                onPointerLeave={() => setHoveredItemId(null)}
              >
                {it.type === 'image' ? (
                  <div className={`w-full h-full bg-white shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden border-4 border-white ${selectedIds.includes(it.id) ? 'ring-4 ring-indigo-400 ring-opacity-50' : 'hover:scale-[1.02] transition-transform'}`}>
                    <img src={it.image} className="w-full h-full object-cover pointer-events-none" alt="" />
                  </div>
                ) : (
                  <div className={`w-full h-full bg-white/90 backdrop-blur-sm shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-3xl border border-white flex flex-col p-6 overflow-hidden transition-all duration-200 ${selectedIds.includes(it.id) ? 'ring-4 ring-indigo-400 ring-opacity-30 translate-y-[-2px] shadow-[0_20px_40px_rgb(0,0,0,0.12)]' : 'hover:shadow-[0_15px_35px_rgb(0,0,0,0.1)] hover:translate-y-[-1px]'}`}>
                    <div className={`w-12 h-1.5 rounded-full mb-4 shrink-0`} style={{ backgroundColor: NOTE_TYPES.find(n => n.id === it.type)?.color || '#e2e8f0' }}></div>
                    {it.sourceDocId && <div className="absolute top-6 right-6 text-slate-300 hover:text-indigo-500 transition-colors"><LinkIcon className="w-4 h-4" /></div>}
                    {it.id === editingId ? (
                      <textarea 
                        className="w-full h-full resize-none bg-transparent outline-none font-serif text-slate-800 leading-relaxed font-sans selection:bg-indigo-100" 
                        style={{ fontSize: `${it.fontSize || 16}px` }}
                        value={typeof it.text === 'string' ? it.text : JSON.stringify(it.text)} 
                        onChange={(e) => updateNodeText(it.id, e.target.value)} 
                        onBlur={() => setEditingId(null)} 
                        autoFocus 
                        onPointerDown={(e) => e.stopPropagation()} 
                      />
                    ) : (
                      <div className="font-serif text-slate-800 leading-relaxed font-sans select-none overflow-hidden text-ellipsis h-full" style={{ fontSize: `${it.fontSize || 16}px` }}>
                        {typeof it.text === 'string' ? it.text : "Invalid Data"}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Z-Layer 4: Ink & Selection Tools (SVG Overlay) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-30" style={{ pointerEvents: (tool === 'pen' || tool === 'highlighter' || tool === 'lasso' || tool === 'snip' || tool === 'pan' || tool === 'magic-pen' || tool === 'eraser') ? 'auto' : 'none' }}>
             <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                {strokes.map(s => (
                  <path 
                    key={s.id} 
                    d={strokeToPath(s.points)} 
                    fill="none" 
                    stroke={s.color} 
                    strokeWidth={s.width} 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    opacity={s.opacity} 
                    style={{ mixBlendMode: s.opacity < 1.0 ? 'multiply' : 'normal' }}
                  />
                ))}
                {currentStroke && (
                  <path 
                    d={strokeToPath(currentStroke.points)} 
                    fill="none" 
                    stroke={currentStroke.color} 
                    strokeWidth={currentStroke.width} 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    opacity={currentStroke.opacity}
                    style={{ mixBlendMode: currentStroke.opacity < 1.0 ? 'multiply' : 'normal' }}
                  />
                )}
                {lassoPoints && <path d={strokeToPath(lassoPoints) + "Z"} fill="rgba(99, 102, 241, 0.05)" stroke="#6366f1" strokeWidth={2} strokeDasharray="5,5" />}
                {selectionRect && (tool === 'select' || tool === 'snip') && <rect x={selectionRect.x} y={selectionRect.y} width={selectionRect.w} height={selectionRect.h} fill="rgba(99, 102, 241, 0.05)" stroke="#6366f1" strokeDasharray="5,5" strokeWidth={2} rx={4} />}
             </g>
          </svg>

          <div className="absolute bottom-8 right-8 flex items-center gap-3 z-40">
            <button onClick={() => exportAsPDF()} className="bg-white/90 backdrop-blur-xl border border-white/50 text-slate-600 px-5 py-2.5 rounded-2xl text-sm font-semibold shadow-lg shadow-slate-200/50 hover:bg-white hover:text-indigo-600 hover:shadow-xl transition-all transform hover:-translate-y-0.5">Export PDF</button>
            <button onClick={clearCanvas} className="bg-white/90 backdrop-blur-xl border border-white/50 text-slate-600 px-5 py-2.5 rounded-2xl text-sm font-semibold shadow-lg shadow-slate-200/50 hover:bg-white hover:text-rose-600 hover:shadow-xl transition-all transform hover:-translate-y-0.5">Clear</button>
          </div>
        </div>
      </div>
    </div>
  );
}