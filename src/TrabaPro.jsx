import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "trabapro_prototipo_v7";
const LOGO_SRC = `${import.meta.env.BASE_URL}logo.png`;

function makeBirdSvgDataUrl(plumaje = "Gallino", sexo = "Gallo") {
  const palette = {
    Gallino: { body: "#b91c1c", accent: "#f59e0b", wing: "#7f1d1d" },
    Giro: { body: "#d97706", accent: "#fef3c7", wing: "#92400e" },
    Cenizo: { body: "#64748b", accent: "#e2e8f0", wing: "#334155" },
    Pinto: { body: "#ea580c", accent: "#f8fafc", wing: "#1e293b" },
    Indio: { body: "#991b1b", accent: "#eab308", wing: "#450a0a" },
    Jabao: { body: "#c2410c", accent: "#fde68a", wing: "#7c2d12" },
    Negro: { body: "#1e293b", accent: "#38bdf8", wing: "#0f172a" },
  };
  const colors = palette[plumaje] || palette.Gallino;
  const combColor = sexo === "Gallina" || sexo === "Polla" ? "#f43f5e" : "#ef4444";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="20" fill="#0f172a"/>
    <circle cx="60" cy="60" r="44" fill="${colors.wing}" opacity="0.55"/>
    <path d="M26 74 C24 52, 42 36, 62 40 C76 43, 86 52, 92 64 C80 76, 56 86, 26 74 Z" fill="${colors.body}"/>
    <path d="M40 62 C52 54, 70 56, 82 66 C70 74, 52 74, 40 62 Z" fill="${colors.wing}"/>
    <circle cx="72" cy="36" r="13" fill="${colors.body}"/>
    <path d="M67 22 C69 15, 75 15, 76 22 C79 16, 84 18, 81 24 Z" fill="${combColor}"/>
    <polygon points="84,35 94,38 84,42" fill="${colors.accent}"/>
    <circle cx="76" cy="34" r="2.2" fill="#f8fafc"/>
    <line x1="54" y1="78" x2="52" y2="96" stroke="#eab308" stroke-width="4" stroke-linecap="round"/>
    <line x1="66" y1="78" x2="68" y2="96" stroke="#eab308" stroke-width="4" stroke-linecap="round"/>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getBirdImageSrc(ave) {
  const raw = ave?.fotoUrl?.trim();
  if (!raw) return makeBirdSvgDataUrl(ave?.plumaje, ave?.sexo);
  if (raw.startsWith("data:") || raw.startsWith("http")) return raw;
  const base = import.meta.env.BASE_URL || "/";
  return raw.startsWith("/") ? `${base}${raw.slice(1)}` : `${base}${raw}`;
}

function compressImageFile(file, callback) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 320;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      const compressed = canvas.toDataURL("image/jpeg", 0.82);
      callback(compressed);
    };
    img.src = String(reader.result || "");
  };
  reader.readAsDataURL(file);
}

function getStatusStyle(estado = "") {
  const e = estado.toLowerCase();
  if (e.includes("cuido")) return { bg: "rgba(37,99,235,0.16)", color: "#60a5fa", border: "rgba(59,130,246,0.35)", accent: "#3b82f6" };
  if (e.includes("gan")) return { bg: "rgba(22,163,74,0.18)", color: "#4ade80", border: "rgba(34,197,94,0.35)", accent: "#22c55e" };
  if (e.includes("descanso")) return { bg: "rgba(217,119,6,0.18)", color: "#fbbf24", border: "rgba(245,158,11,0.35)", accent: "#f59e0b" };
  if (e.includes("cría") || e.includes("cria")) return { bg: "rgba(168,85,247,0.18)", color: "#c084fc", border: "rgba(168,85,247,0.35)", accent: "#a855f7" };
  if (e.includes("reproductor")) return { bg: "rgba(234,88,12,0.18)", color: "#fb923c", border: "rgba(249,115,22,0.35)", accent: "#f97316" };
  if (e.includes("perdi")) return { bg: "rgba(220,38,38,0.18)", color: "#f87171", border: "rgba(239,68,68,0.35)", accent: "#ef4444" };
  return { bg: "rgba(148,163,184,0.16)", color: "#cbd5e1", border: "rgba(148,163,184,0.3)", accent: "#94a3b8" };
}

function NavIcon({ id, active }) {
  const stroke = active ? "#3b82f6" : "currentColor";
  const sw = active ? 2.3 : 1.8;
  if (id === "inventario") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (id === "ficha") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    );
  }
  if (id === "cruces") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 3v3a4 4 0 0 0 8 0V3" />
        <path d="M12 10v11" />
        <path d="M8 21h8" />
        <circle cx="12" cy="15" r="2.5" />
      </svg>
    );
  }
  if (id === "coliseo") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

const INITIAL_DATA = {
  online: true,
  role: "administrador",
  accessCodeInput: "",
  activeRoleLabel: "Administrador (Dueño)",
  tab: "inventario",
  theme: "dark",
  search: "",
  keypadOpen: false,
  sexoFilter: "TODOS",
  estadoFilter: "TODOS",
  galponFilter: "TODOS",
  marcajeFilter: "TODOS",
  yearFilter: "TODOS",
  castadorFilter: "TODOS",
  torneoFilter: "TODOS",
  selectedIds: [],
  activeAveId: "641",
  showNewAveModal: false,
  showPeleaModal: false,
  showCuidoModal: false,
  aves: [
    {
      id: "641",
      placa: "641",
      nombre: "Relámpago",
      plumaje: "Gallino",
      sexo: "Gallo",
      estado: "Cuido",
      galpon: "Galpón A",
      marcaje: 8,
      anio: 2025,
      castador: "Don Tomás",
      padreId: "109",
      madreId: "204",
      fotoUrl: "/aves/641.png",
      pesos: [
        { fecha: "02 Dic", lb: 4, oz: 2, dec: 0, nota: "Entrada a cuido" },
        { fecha: "05 Dic", lb: 4, oz: 1, dec: 5, nota: "Trabajo suave" },
        { fecha: "08 Dic", lb: 4, oz: 1, dec: 0, nota: "Tope 1" },
        { fecha: "10 Dic", lb: 4, oz: 0, dec: 8, nota: "Cuido estable" },
      ],
      trabajos: [
        { fecha: "10 Dic", tipo: "Cuido", detalle: "Sol 20m + caminadora + vitamina B12" },
        { fecha: "08 Dic", tipo: "Tope", detalle: "Tope de 3 min con sparring #690 · buena espuela" },
      ],
      peleas: [
        {
          id: "p1",
          resultado: "Ganó",
          oponente: "Traba El Roble #312",
          coliseo: "Coliseo Central",
          torneo: "Copa Diciembre",
          tiempo: "4m 18s",
          apuesta: "$1,500",
          fecha: "15 Nov 2026",
          video: "https://example.com/pelea-641",
          notas: "Remate rápido arriba",
        },
      ],
      chat: [
        { autor: "Don Tomás", hora: "07:15 AM", texto: "Comió bien hoy, sin novedad en patas." },
        { autor: "Joel", hora: "08:05 AM", texto: "Mantener en sol moderado y revisar peso mañana." },
      ],
    },
    {
      id: "712",
      placa: "712",
      nombre: "Sombra Negra",
      plumaje: "Negro",
      sexo: "Gallo",
      estado: "Ganó",
      galpon: "Galpón A",
      marcaje: 8,
      anio: 2025,
      castador: "Don Tomás",
      padreId: "109",
      madreId: "219",
      fotoUrl: "/aves/712.png",
      pesos: [
        { fecha: "03 Dic", lb: 4, oz: 5, dec: 0, nota: "Peso inicial" },
        { fecha: "07 Dic", lb: 4, oz: 4, dec: 2, nota: "Descanso" },
        { fecha: "11 Dic", lb: 4, oz: 2, dec: 8, nota: "Bajó más de 1 oz" },
      ],
      trabajos: [
        { fecha: "11 Dic", tipo: "Medicamento", detalle: "Electrolitos + complejo mineral" },
      ],
      peleas: [
        {
          id: "p2",
          resultado: "Ganó",
          oponente: "Traba La Loma #104",
          coliseo: "Gallera Norte",
          torneo: "Pool Apertura",
          tiempo: "6m 05s",
          apuesta: "$2,000",
          fecha: "28 Nov 2026",
          video: "",
          notas: "Buen corte en el segundo minuto",
        },
        {
          id: "p3",
          resultado: "Tabla",
          oponente: "Traba San José #88",
          coliseo: "Coliseo Central",
          torneo: "Copa Diciembre",
          tiempo: "12m 00s",
          apuesta: "$1,000",
          fecha: "04 Dic 2026",
          video: "",
          notas: "Pelea pareja hasta el cierre",
        },
      ],
      chat: [
        { autor: "Carlos (Cuido)", hora: "06:40 AM", texto: "Hoy marcó 1.2 oz menos que en el primer control." },
      ],
    },
    {
      id: "528",
      placa: "528",
      nombre: "Giro Real",
      plumaje: "Giro",
      sexo: "Gallo",
      estado: "Descanso",
      galpon: "Galpón B",
      marcaje: 4,
      anio: 2024,
      castador: "Reyes",
      padreId: "109",
      madreId: "204",
      fotoUrl: "/aves/528.png",
      pesos: [
        { fecha: "01 Dic", lb: 4, oz: 6, dec: 0, nota: "Post-combate" },
        { fecha: "09 Dic", lb: 4, oz: 6, dec: 4, nota: "Recuperado" },
      ],
      trabajos: [
        { fecha: "09 Dic", tipo: "Descanso", detalle: "Voladero libre + dieta ligera" },
      ],
      peleas: [
        {
          id: "p4",
          resultado: "Perdió",
          oponente: "Traba El Sur #55",
          coliseo: "Gallera Norte",
          torneo: "Pool Apertura",
          tiempo: "7m 40s",
          apuesta: "$1,200",
          fecha: "10 Nov 2026",
          video: "",
          notas: "Cedió tras golpe en el cuello",
        },
      ],
      chat: [],
    },
    {
      id: "204",
      placa: "204",
      nombre: "Perla Blanca",
      plumaje: "Cenizo",
      sexo: "Gallina",
      estado: "Cría",
      galpon: "Galpón C",
      marcaje: 8,
      anio: 2024,
      castador: "Reyes",
      padreId: "109",
      madreId: "",
      fotoUrl: "/aves/204.png",
      pesos: [
        { fecha: "04 Dic", lb: 3, oz: 8, dec: 0, nota: "Línea de cría" },
      ],
      trabajos: [],
      peleas: [],
      chat: [],
    },
    {
      id: "219",
      placa: "219",
      nombre: "Canela Fina",
      plumaje: "Jabao",
      sexo: "Gallina",
      estado: "Cría",
      galpon: "Galpón C",
      marcaje: 2,
      anio: 2025,
      castador: "Don Tomás",
      padreId: "",
      madreId: "204",
      fotoUrl: "/aves/219.png",
      pesos: [
        { fecha: "04 Dic", lb: 3, oz: 6, dec: 5, nota: "Línea de cría" },
      ],
      trabajos: [],
      peleas: [],
      chat: [],
    },
    {
      id: "109",
      placa: "109",
      nombre: "El Padrino",
      plumaje: "Indio",
      sexo: "Gallo",
      estado: "Reproductor",
      galpon: "Galpón D",
      marcaje: 8,
      anio: 2023,
      castador: "Don Tomás",
      padreId: "",
      madreId: "",
      fotoUrl: "/aves/109.png",
      pesos: [
        { fecha: "01 Dic", lb: 4, oz: 8, dec: 0, nota: "Padre base" },
      ],
      trabajos: [],
      peleas: [
        {
          id: "p5",
          resultado: "Ganó",
          oponente: "Traba Real #19",
          coliseo: "Coliseo Central",
          torneo: "Copa Diciembre",
          tiempo: "3m 50s",
          apuesta: "$2,500",
          fecha: "14 Ago 2025",
          video: "",
          notas: "Semental probado",
        },
        {
          id: "p6",
          resultado: "Nula",
          oponente: "Traba Del Valle #77",
          coliseo: "Coliseo Central",
          torneo: "Pool Apertura",
          tiempo: "2m 10s",
          apuesta: "$1,000",
          fecha: "20 Sep 2025",
          video: "",
          notas: "Suspendida por falla de valla",
        },
      ],
      chat: [],
    },
  ],
};

function totalOz(p) {
  return (Number(p.lb) || 0) * 16 + (Number(p.oz) || 0) + (Number(p.dec) || 0) / 10;
}

function formatPeso(p) {
  if (!p) return "—";
  return `${p.lb} lb ${p.oz} oz ${p.dec}`;
}

function getRecordSummary(peleas = []) {
  let v = 0, d = 0, t = 0, n = 0;
  for (const r of peleas) {
    if (r.resultado === "Ganó") v += 1;
    else if (r.resultado === "Perdió") d += 1;
    else if (r.resultado === "Tabla") t += 1;
    else if (r.resultado === "Nula") n += 1;
  }
  const promedio = v + d > 0 ? Math.round((v / (v + d)) * 1000) : 0;
  return { v, d, t, n, promedio, textoCorto: `${v}V-${d}D-${t}T` };
}

function getAncestors(aveId, avesMap, depth = 1, acc = {}) {
  const ave = avesMap.get(aveId);
  if (!ave || depth > 4) return acc;
  for (const parentId of [ave.padreId, ave.madreId]) {
    if (parentId && avesMap.has(parentId)) {
      if (!acc[parentId]) acc[parentId] = [];
      acc[parentId].push(depth);
      getAncestors(parentId, avesMap, depth + 1, acc);
    }
  }
  return acc;
}

function calculateConsanguinidad(ave, avesMap) {
  if (!ave || !ave.padreId || !ave.madreId) {
    return { pct: 0, commonAncestors: [] };
  }
  const sireAnc = getAncestors(ave.padreId, avesMap, 1, {});
  const damAnc = getAncestors(ave.madreId, avesMap, 1, {});
  let total = 0;
  const commonAncestors = [];
  for (const ancId of Object.keys(sireAnc)) {
    if (damAnc[ancId]) {
      let contrib = 0;
      for (const n1 of sireAnc[ancId]) {
        for (const n2 of damAnc[ancId]) {
          contrib += Math.pow(0.5, n1 + n2);
        }
      }
      total += contrib * 100;
      const ancObj = avesMap.get(ancId);
      commonAncestors.push({
        id: ancId,
        nombre: ancObj ? ancObj.nombre : ancId,
        contrib: Number((contrib * 100).toFixed(2)),
      });
    }
  }
  return { pct: Number(total.toFixed(2)), commonAncestors };
}

function WeightSparkline({ pesos = [], isDark }) {
  if (!pesos || pesos.length < 2) return null;
  const values = pesos.map((p) => totalOz(p));
  const min = Math.min(...values) - 0.5;
  const max = Math.max(...values) + 0.5;
  const span = Math.max(0.5, max - min);
  const w = 260;
  const h = 54;
  const pts = values.map((v, i) => {
    const x = 10 + (i / (values.length - 1)) * (w - 20);
    const y = h - 10 - ((v - min) / span) * (h - 20);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 10, background: isDark ? "rgba(15,23,42,0.65)" : "#f1f5f9" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: isDark ? "#94a3b8" : "#64748b", marginBottom: 4 }}>
        <span>Curva de peso ({pesos.length} controles)</span>
        <span>{formatPeso(pesos[0])} → {formatPeso(pesos[pesos.length - 1])}</span>
      </div>
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <polyline fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={pts.join(" ")} />
        {pts.map((pt, idx) => {
          const [cx, cy] = pt.split(",");
          return <circle key={idx} cx={cx} cy={cy} r="3.5" fill={idx === pts.length - 1 ? "#22c55e" : "#3b82f6"} />;
        })}
      </svg>
    </div>
  );
}

export default function TrabaPro() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_DATA, ...parsed };
      }
    } catch {}
    return INITIAL_DATA;
  });

  const [logoError, setLogoError] = useState(false);
  const [isEditingAve, setIsEditingAve] = useState(false);

  const [editAveForm, setEditAveForm] = useState({
    placa: "",
    nombre: "",
    plumaje: "Gallino",
    sexo: "Gallo",
    estado: "Cuido",
    galpon: "Galpón A",
    marcaje: 0,
    anio: 2025,
    castador: "Don Tomás",
    padreId: "",
    madreId: "",
    fotoUrl: "",
  });

  const [newAve, setNewAve] = useState({
    placa: "",
    nombre: "",
    plumaje: "Gallino",
    sexo: "Gallo",
    estado: "Cuido",
    galpon: "Galpón A",
    marcaje: 8,
    anio: 2025,
    castador: "Don Tomás",
    padreId: "109",
    madreId: "204",
    fotoUrl: "",
    lb: 4,
    oz: 0,
    dec: 0,
  });

  const [newPelea, setNewPelea] = useState({
    resultado: "Ganó",
    oponente: "",
    coliseo: "Coliseo Central",
    torneo: "Copa Diciembre",
    tiempo: "4m 00s",
    apuesta: "$1,000",
    fecha: "11 Dic 2026",
    video: "",
    notas: "",
  });

  const [cuidoForm, setCuidoForm] = useState({
    lb: 4,
    oz: 0,
    dec: 0,
    notaPeso: "Control diario",
    tipoTrabajo: "Cuido",
    detalleTrabajo: "Sol + ejercicio + agua fresca",
    chatMsg: "",
  });

  const [bulkGalpon, setBulkGalpon] = useState("Galpón B");
  const [bulkEstado, setBulkEstado] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const avesMap = useMemo(() => {
    const m = new Map();
    for (const a of state.aves) m.set(a.id, a);
    return m;
  }, [state.aves]);

  const activeAve = useMemo(() => {
    return avesMap.get(state.activeAveId) || state.aves[0] || null;
  }, [avesMap, state.activeAveId, state.aves]);

  useEffect(() => {
    if (activeAve) {
      setEditAveForm({
        placa: activeAve.placa || "",
        nombre: activeAve.nombre || "",
        plumaje: activeAve.plumaje || "Gallino",
        sexo: activeAve.sexo || "Gallo",
        estado: activeAve.estado || "Cuido",
        galpon: activeAve.galpon || "Galpón A",
        marcaje: activeAve.marcaje ?? 0,
        anio: activeAve.anio || 2025,
        castador: activeAve.castador || "Don Tomás",
        padreId: activeAve.padreId || "",
        madreId: activeAve.madreId || "",
        fotoUrl: activeAve.fotoUrl || "",
      });
      setIsEditingAve(false);
      if (activeAve.pesos?.length) {
        const last = activeAve.pesos[activeAve.pesos.length - 1];
        setCuidoForm((prev) => ({
          ...prev,
          lb: last.lb,
          oz: last.oz,
          dec: last.dec,
        }));
      }
    }
  }, [activeAve?.id]);

  const canEdit = state.role === "administrador" || state.role === "cuido" || state.role === "personalizado";

  const inventorySummary = useMemo(() => {
    const total = state.aves.length;
    const cuido = state.aves.filter((a) => a.estado === "Cuido").length;
    const ganadoras = state.aves.filter((a) => (a.peleas || []).some((p) => p.resultado === "Ganó")).length;
    const cria = state.aves.filter((a) => a.estado === "Cría" || a.estado === "Reproductor").length;
    return { total, cuido, ganadoras, cria };
  }, [state.aves]);

  const filteredAves = useMemo(() => {
    const q = state.search.trim().toLowerCase();
    return state.aves.filter((ave) => {
      if (state.sexoFilter !== "TODOS" && ave.sexo !== state.sexoFilter) return false;
      if (state.estadoFilter !== "TODOS" && ave.estado.toLowerCase() !== state.estadoFilter.toLowerCase()) return false;
      if (state.galponFilter !== "TODOS" && ave.galpon !== state.galponFilter) return false;
      if (state.marcajeFilter !== "TODOS" && String(ave.marcaje) !== String(state.marcajeFilter)) return false;
      if (state.yearFilter !== "TODOS" && String(ave.anio) !== String(state.yearFilter)) return false;
      if (state.castadorFilter !== "TODOS" && ave.castador !== state.castadorFilter) return false;

      if (!q) return true;
      if (q === "cuido") return ave.estado.toLowerCase().includes("cuido");
      if (q === "ganó" || q === "gano") return ave.peleas.some((p) => p.resultado === "Ganó");
      const mMatch = q.match(/^marcados?\s+(\d+)$/);
      if (mMatch) return String(ave.marcaje) === mMatch[1];

      return (
        ave.placa.toLowerCase().includes(q) ||
        ave.nombre.toLowerCase().includes(q) ||
        ave.plumaje.toLowerCase().includes(q) ||
        ave.estado.toLowerCase().includes(q) ||
        ave.galpon.toLowerCase().includes(q) ||
        ave.castador.toLowerCase().includes(q) ||
        String(ave.marcaje) === q
      );
    });
  }, [state]);

  const globalStats = useMemo(() => {
    let v = 0, d = 0, t = 0, n = 0;
    const combates = [];
    for (const ave of state.aves) {
      for (const p of ave.peleas || []) {
        if (state.torneoFilter !== "TODOS" && p.torneo !== state.torneoFilter) continue;
        if (state.yearFilter !== "TODOS" && !String(p.fecha || "").includes(String(state.yearFilter))) continue;
        if (state.castadorFilter !== "TODOS" && ave.castador !== state.castadorFilter) continue;
        combates.push({ ...p, avePlaca: ave.placa, aveNombre: ave.nombre, aveFoto: getBirdImageSrc(ave) });
        if (p.resultado === "Ganó") v += 1;
        else if (p.resultado === "Perdió") d += 1;
        else if (p.resultado === "Tabla") t += 1;
        else if (p.resultado === "Nula") n += 1;
      }
    }
    const promedio = v + d > 0 ? Math.round((v / (v + d)) * 1000) : 0;
    return { v, d, t, n, promedio, combates };
  }, [state.aves, state.torneoFilter, state.yearFilter, state.castadorFilter]);

  const crucesRecomendados = useMemo(() => {
    const gallinas = state.aves.filter((a) => a.sexo === "Gallina" || a.sexo === "Polla");
    const machos = state.aves.filter((a) => a.sexo === "Gallo" || a.sexo === "Pollo");
    return gallinas.map((hen) => {
      const scored = machos
        .filter((m) => m.id !== hen.id)
        .map((m) => {
          const hijos = state.aves.filter((h) => h.padreId === m.id && h.madreId === hen.id);
          let wins = 0, totalCombates = 0;
          for (const h of hijos) {
            for (const p of h.peleas || []) {
              if (p.resultado === "Ganó" || p.resultado === "Perdió") {
                totalCombates += 1;
                if (p.resultado === "Ganó") wins += 1;
              }
            }
          }
          const simAve = { id: "sim", padreId: m.id, madreId: hen.id };
          const cons = calculateConsanguinidad(simAve, avesMap);
          const efectividad = totalCombates > 0 ? Math.round((wins / totalCombates) * 100) : 75;
          return { macho: m, hijosCount: hijos.length, efectividad, cons };
        })
        .sort((a, b) => b.efectividad - a.efectividad);

      return { hen, options: scored };
    });
  }, [state.aves, avesMap]);

  function handleCodeUnlock(e) {
    e.preventDefault();
    const clean = state.accessCodeInput.replace(/\D/g, "");
    if (clean === "482910") {
      setState((s) => ({ ...s, role: "cuido", activeRoleLabel: "Cuido (Código 482910)" }));
    } else if (clean === "915004") {
      setState((s) => ({ ...s, role: "lectura", activeRoleLabel: "Solo lectura (Código 915004)" }));
    } else if (clean === "770123") {
      setState((s) => ({ ...s, role: "personalizado", activeRoleLabel: "Personalizado (Código 770123)" }));
    } else {
      setState((s) => ({ ...s, role: "administrador", activeRoleLabel: "Administrador (Código maestro)" }));
    }
  }

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    compressImageFile(file, (compressed) => {
      setNewAve((prev) => ({ ...prev, fotoUrl: compressed }));
    });
  }

  function handleEditPhotoUpload(e) {
    const file = e.target.files?.[0];
    compressImageFile(file, (compressed) => {
      setEditAveForm((prev) => ({ ...prev, fotoUrl: compressed }));
    });
  }

  function handleSaveAveEdit(e) {
    e.preventDefault();
    if (!canEdit || !activeAve) return;
    const cleanPlaca = (editAveForm.placa || activeAve.placa || activeAve.id).trim();
    const nextId = cleanPlaca || activeAve.id;

    setState((s) => ({
      ...s,
      activeAveId: nextId,
      selectedIds: s.selectedIds.map((x) => (x === activeAve.id ? nextId : x)),
      aves: s.aves.map((a) => {
        if (a.id !== activeAve.id) return a;
        return {
          ...a,
          id: nextId,
          placa: cleanPlaca,
          nombre: editAveForm.nombre.trim() || `Ave #${cleanPlaca}`,
          plumaje: editAveForm.plumaje,
          sexo: editAveForm.sexo,
          estado: editAveForm.estado,
          galpon: editAveForm.galpon,
          marcaje: Number(editAveForm.marcaje) || 0,
          anio: Number(editAveForm.anio) || a.anio,
          castador: editAveForm.castador.trim() || a.castador,
          padreId: editAveForm.padreId.trim(),
          madreId: editAveForm.madreId.trim(),
          fotoUrl: editAveForm.fotoUrl,
        };
      }),
    }));
    setIsEditingAve(false);
  }

  function handleCreateAve(e) {
    e.preventDefault();
    if (!canEdit || !newAve.placa.trim()) return;
    const id = newAve.placa.trim();
    const created = {
      id,
      placa: id,
      nombre: newAve.nombre.trim() || `Ave #${id}`,
      plumaje: newAve.plumaje,
      sexo: newAve.sexo,
      estado: newAve.estado,
      galpon: newAve.galpon,
      marcaje: Number(newAve.marcaje) || 0,
      anio: Number(newAve.anio) || 2025,
      castador: newAve.castador,
      padreId: newAve.padreId,
      madreId: newAve.madreId,
      fotoUrl: newAve.fotoUrl,
      pesos: [{ fecha: "Hoy", lb: Number(newAve.lb), oz: Number(newAve.oz), dec: Number(newAve.dec), nota: "Alta inicial" }],
      trabajos: [],
      peleas: [],
      chat: [],
    };
    setState((s) => ({
      ...s,
      aves: [created, ...s.aves],
      activeAveId: id,
      showNewAveModal: false,
    }));
    setNewAve((prev) => ({ ...prev, placa: "", nombre: "", fotoUrl: "" }));
  }

  function handleBulkMove() {
    if (!canEdit || !state.selectedIds.length) return;
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        s.selectedIds.includes(a.id)
          ? { ...a, galpon: bulkGalpon || a.galpon, estado: bulkEstado || a.estado }
          : a
      ),
      selectedIds: [],
    }));
  }

  function handleAddPelea(e) {
    e.preventDefault();
    if (!canEdit || !activeAve) return;
    const pelea = {
      id: "p_" + Date.now(),
      ...newPelea,
    };
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => (a.id === activeAve.id ? { ...a, peleas: [pelea, ...(a.peleas || [])] } : a)),
      showPeleaModal: false,
    }));
    setNewPelea((prev) => ({ ...prev, oponente: "", notas: "", video: "" }));
  }

  function handleSavePeso(e) {
    e.preventDefault();
    if (!canEdit || !activeAve) return;
    const entry = {
      fecha: "Hoy",
      lb: Number(cuidoForm.lb),
      oz: Number(cuidoForm.oz),
      dec: Number(cuidoForm.dec),
      nota: cuidoForm.notaPeso || "Peso registrado",
    };
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => (a.id === activeAve.id ? { ...a, pesos: [...(a.pesos || []), entry] } : a)),
    }));
  }

  function handleSendChat(e) {
    e.preventDefault();
    if (!activeAve || !cuidoForm.chatMsg.trim()) return;
    const msg = {
      autor: state.activeRoleLabel.split(" ")[0],
      hora: "Ahora",
      texto: cuidoForm.chatMsg.trim(),
    };
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => (a.id === activeAve.id ? { ...a, chat: [...(a.chat || []), msg] } : a)),
    }));
    setCuidoForm((prev) => ({ ...prev, chatMsg: "" }));
  }

  function handleResetDemo() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setState(INITIAL_DATA);
  }

  const isDark = state.theme === "dark";
  const bg = isDark ? "#090e1a" : "#f1f5f9";
  const cardBg = isDark ? "#131c31" : "#ffffff";
  const elevatedBg = isDark ? "#1a2540" : "#f8fafc";
  const text = isDark ? "#f8fafc" : "#0f172a";
  const muted = isDark ? "#94a3b8" : "#475569";
  const border = isDark ? "#24324f" : "#e2e8f0";
  const shadow = isDark ? "0 10px 25px -8px rgba(0,0,0,0.55)" : "0 8px 20px -6px rgba(15,23,42,0.08)";

  const activeCons = activeAve ? calculateConsanguinidad(activeAve, avesMap) : { pct: 0, commonAncestors: [] };
  const activeRecord = activeAve ? getRecordSummary(activeAve.peleas) : { v: 0, d: 0, t: 0, n: 0, promedio: 0, textoCorto: "0V-0D-0T" };

  let pesoAlerta1Oz = null;
  if (activeAve && activeAve.pesos && activeAve.pesos.length >= 2) {
    const prevP = activeAve.pesos[activeAve.pesos.length - 2];
    const currP = activeAve.pesos[activeAve.pesos.length - 1];
    const diffOz = Math.abs(totalOz(currP) - totalOz(prevP));
    if (diffOz >= 1) {
      pesoAlerta1Oz = diffOz.toFixed(1);
    }
  }

  const hasActiveFilters =
    state.search ||
    state.sexoFilter !== "TODOS" ||
    state.estadoFilter !== "TODOS" ||
    state.galponFilter !== "TODOS" ||
    state.marcajeFilter !== "TODOS" ||
    state.yearFilter !== "TODOS" ||
    state.castadorFilter !== "TODOS";

  const previewEditSrc = getBirdImageSrc({
    ...activeAve,
    fotoUrl: editAveForm.fotoUrl,
    plumaje: editAveForm.plumaje,
    sexo: editAveForm.sexo,
  });

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", paddingBottom: 86 }}>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: isDark ? "rgba(19,28,49,0.92)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${border}`,
          padding: "12px 16px",
        }}
      >
        <div style={{ maxWidth: 980, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {!logoError ? (
              <img
                src={LOGO_SRC}
                alt="Logo TrabaPro"
                onError={() => setLogoError(true)}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  objectFit: "cover",
                  border: "2px solid rgba(59,130,246,0.45)",
                  background: elevatedBg,
                  boxShadow: "0 4px 12px rgba(37,99,235,0.25)",
                }}
              />
            ) : (
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg, #2563eb, #1d4ed8)", color: "#fff", fontWeight: 900, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                TP
              </div>
            )}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 900, fontSize: 19, letterSpacing: "-0.02em" }}>TrabaPro</span>
                <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 999, background: "rgba(59,130,246,0.18)", color: "#60a5fa", letterSpacing: "0.04em" }}>
                  PRO
                </span>
              </div>
              <div style={{ fontSize: 12, color: muted }}>{state.activeRoleLabel}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }))}
              style={{ padding: "7px 11px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text, cursor: "pointer", fontSize: 12, fontWeight: 600 }}
            >
              {isDark ? "☀ Claro" : "☾ Oscuro"}
            </button>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, online: !s.online }))}
              style={{
                padding: "7px 12px",
                borderRadius: 999,
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: state.online ? "rgba(22,163,74,0.2)" : "rgba(217,119,6,0.2)",
                color: state.online ? "#4ade80" : "#fbbf24",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 999, background: state.online ? "#22c55e" : "#f59e0b" }} />
              {state.online ? "Nube al día" : "Sin conexión"}
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 980, margin: "0 auto", padding: 16 }}>
        {/* ======================== 1. INVENTARIO ======================== */}
        {state.tab === "inventario" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: 10 }}>
              {[
                { label: "Total aves", value: inventorySummary.total, color: "#3b82f6" },
                { label: "En cuido", value: inventorySummary.cuido, color: "#60a5fa" },
                { label: "Con victoria", value: inventorySummary.ganadoras, color: "#22c55e" },
                { label: "Cría / Reprod.", value: inventorySummary.cria, color: "#c084fc" },
              ].map((stat) => (
                <div key={stat.label} style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 14, padding: "12px 14px", boxShadow: shadow }}>
                  <div style={{ fontSize: 11, color: muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{stat.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: stat.color, marginTop: 2 }}>{stat.value}</div>
                </div>
              ))}
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 14, boxShadow: shadow }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                <input
                  value={state.search}
                  onChange={(e) => setState((s) => ({ ...s, search: e.target.value }))}
                  placeholder='Busca placa, nombre, o escribe "cuido", "ganó", "marcados 8"...'
                  style={{ flex: 1, minWidth: 220, padding: "10px 14px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 14 }}
                />
                <button
                  type="button"
                  onClick={() => setState((s) => ({ ...s, keypadOpen: !s.keypadOpen }))}
                  style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${border}`, background: state.keypadOpen ? "#2563eb" : elevatedBg, color: state.keypadOpen ? "#fff" : text, fontWeight: 700, cursor: "pointer" }}
                >
                  123 Placa
                </button>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, showNewAveModal: true }))}
                    style={{ padding: "10px 16px", borderRadius: 10, border: "none", background: "linear-gradient(135deg, #2563eb, #1d4ed8)", color: "#fff", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 12px rgba(37,99,235,0.35)" }}
                  >
                    + Nueva Ave
                  </button>
                )}
              </div>

              {state.keypadOpen && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12, background: elevatedBg, padding: 12, borderRadius: 12, border: `1px solid ${border}` }}>
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Borrar", "0", "Listo"].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        if (k === "Borrar") setState((s) => ({ ...s, search: s.search.slice(0, -1) }));
                        else if (k === "Listo") setState((s) => ({ ...s, keypadOpen: false }));
                        else setState((s) => ({ ...s, search: s.search + k }));
                      }}
                      style={{
                        padding: "12px",
                        borderRadius: 10,
                        border: `1px solid ${border}`,
                        background: k === "Listo" ? "#2563eb" : cardBg,
                        color: k === "Listo" ? "#fff" : text,
                        fontWeight: 800,
                        fontSize: 16,
                        cursor: "pointer",
                      }}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <select value={state.sexoFilter} onChange={(e) => setState((s) => ({ ...s, sexoFilter: e.target.value }))} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 12 }}>
                  <option value="TODOS">Sexo: Todos</option>
                  <option value="Gallo">Gallo</option>
                  <option value="Pollo">Pollo</option>
                  <option value="Gallina">Gallina</option>
                  <option value="Polla">Polla</option>
                </select>
                <select value={state.estadoFilter} onChange={(e) => setState((s) => ({ ...s, estadoFilter: e.target.value }))} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 12 }}>
                  <option value="TODOS">Estado: Todos</option>
                  <option value="Cuido">Cuido</option>
                  <option value="Ganó">Ganó</option>
                  <option value="Descanso">Descanso</option>
                  <option value="Cría">Cría</option>
                  <option value="Reproductor">Reproductor</option>
                </select>
                <select value={state.galponFilter} onChange={(e) => setState((s) => ({ ...s, galponFilter: e.target.value }))} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 12 }}>
                  <option value="TODOS">Galpón: Todos</option>
                  <option value="Galpón A">Galpón A</option>
                  <option value="Galpón B">Galpón B</option>
                  <option value="Galpón C">Galpón C</option>
                  <option value="Galpón D">Galpón D</option>
                </select>
                <select value={state.marcajeFilter} onChange={(e) => setState((s) => ({ ...s, marcajeFilter: e.target.value }))} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 12 }}>
                  <option value="TODOS">Marcaje: Todos</option>
                  {Array.from({ length: 16 }, (_, idx) => (
                    <option key={idx} value={String(idx)}>Marcaje {idx}</option>
                  ))}
                </select>
                <select value={state.yearFilter} onChange={(e) => setState((s) => ({ ...s, yearFilter: e.target.value }))} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 12 }}>
                  <option value="TODOS">Año: Todos</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
                <select value={state.castadorFilter} onChange={(e) => setState((s) => ({ ...s, castadorFilter: e.target.value }))} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 12 }}>
                  <option value="TODOS">Castador: Todos</option>
                  <option value="Don Tomás">Don Tomás</option>
                  <option value="Reyes">Reyes</option>
                </select>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        search: "",
                        sexoFilter: "TODOS",
                        estadoFilter: "TODOS",
                        galponFilter: "TODOS",
                        marcajeFilter: "TODOS",
                        yearFilter: "TODOS",
                        castadorFilter: "TODOS",
                      }))
                    }
                    style={{ padding: "7px 10px", borderRadius: 8, border: "none", background: "rgba(239,68,68,0.16)", color: "#f87171", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            </div>

            {canEdit && state.selectedIds.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 12, borderRadius: 14, background: cardBg, border: "1px solid #3b82f6", boxShadow: shadow }}>
                <strong style={{ color: "#60a5fa" }}>{state.selectedIds.length} aves seleccionadas</strong>
                <select value={bulkGalpon} onChange={(e) => setBulkGalpon(e.target.value)} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text }}>
                  <option value="Galpón A">Galpón A</option>
                  <option value="Galpón B">Galpón B</option>
                  <option value="Galpón C">Galpón C</option>
                  <option value="Galpón D">Galpón D</option>
                </select>
                <select value={bulkEstado} onChange={(e) => setBulkEstado(e.target.value)} style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text }}>
                  <option value="">Mantener estado</option>
                  <option value="Cuido">Cuido</option>
                  <option value="Descanso">Descanso</option>
                  <option value="Cría">Cría</option>
                </select>
                <button type="button" onClick={handleBulkMove} style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Mover aves
                </button>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
              {filteredAves.map((ave) => {
                const rec = getRecordSummary(ave.peleas);
                const lastPeso = ave.pesos?.[ave.pesos.length - 1];
                const checked = state.selectedIds.includes(ave.id);
                const birdImgSrc = getBirdImageSrc(ave);
                const st = getStatusStyle(ave.estado);

                return (
                  <div
                    key={ave.id}
                    style={{
                      background: cardBg,
                      border: `1px solid ${checked ? "#3b82f6" : border}`,
                      borderTop: `3px solid ${st.accent}`,
                      borderRadius: 16,
                      padding: 14,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      boxShadow: shadow,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <img
                          src={birdImgSrc}
                          alt={`Foto de ${ave.nombre}`}
                          onError={(e) => {
                            e.currentTarget.src = makeBirdSvgDataUrl(ave.plumaje, ave.sexo);
                          }}
                          style={{
                            width: 62,
                            height: 62,
                            borderRadius: 14,
                            objectFit: "cover",
                            border: `2px solid ${st.border}`,
                            background: elevatedBg,
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <span style={{ fontSize: 12, fontWeight: 900, padding: "2px 7px", borderRadius: 6, background: elevatedBg, border: `1px solid ${border}` }}>
                              #{ave.placa}
                            </span>
                            <span style={{ fontWeight: 800, fontSize: 16 }}>{ave.nombre}</span>
                          </div>
                          <div style={{ fontSize: 12, color: muted, marginTop: 3 }}>
                            {ave.sexo} · {ave.plumaje} · Marcaje {ave.marcaje}
                          </div>
                          <div style={{ fontSize: 11, color: muted, marginTop: 1 }}>
                            {ave.galpon} · {ave.castador} ({ave.anio})
                          </div>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        style={{ width: 17, height: 17, accentColor: "#2563eb", cursor: "pointer" }}
                        onChange={() =>
                          setState((s) => ({
                            ...s,
                            selectedIds: checked ? s.selectedIds.filter((x) => x !== ave.id) : [...s.selectedIds, ave.id],
                          }))
                        }
                      />
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                        {ave.estado}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: text }}>
                        Récord: <span style={{ color: "#60a5fa" }}>{rec.textoCorto}</span>
                      </span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTop: `1px solid ${border}` }}>
                      <span style={{ fontSize: 12, color: muted }}>
                        Peso: <strong style={{ color: text }}>{formatPeso(lastPeso)}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                        style={{ padding: "7px 14px", borderRadius: 9, border: "none", background: elevatedBg, color: "#60a5fa", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
                      >
                        Abrir ficha →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================== 2. FICHA DEL AVE ======================== */}
        {state.tab === "ficha" && activeAve && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 18, boxShadow: shadow }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <img
                    src={getBirdImageSrc(activeAve)}
                    alt={`Foto de ${activeAve.nombre}`}
                    onError={(e) => {
                      e.currentTarget.src = makeBirdSvgDataUrl(activeAve.plumaje, activeAve.sexo);
                    }}
                    style={{
                      width: 82,
                      height: 82,
                      borderRadius: 18,
                      objectFit: "cover",
                      border: `2px solid ${getStatusStyle(activeAve.estado).accent}`,
                      background: elevatedBg,
                    }}
                  />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13, fontWeight: 900, padding: "3px 9px", borderRadius: 8, background: "rgba(59,130,246,0.18)", color: "#60a5fa" }}>
                        PLACA #{activeAve.placa}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: getStatusStyle(activeAve.estado).bg, color: getStatusStyle(activeAve.estado).color }}>
                        {activeAve.estado}
                      </span>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4 }}>{activeAve.nombre}</div>
                    <div style={{ fontSize: 13, color: muted }}>
                      {activeAve.sexo} · {activeAve.plumaje} · Marcaje {activeAve.marcaje} · {activeAve.galpon} · {activeAve.castador}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setIsEditingAve((v) => !v)}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 10,
                        border: `1px solid ${isEditingAve ? "#3b82f6" : border}`,
                        background: isEditingAve ? "#2563eb" : elevatedBg,
                        color: isEditingAve ? "#fff" : "#60a5fa",
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      {isEditingAve ? "Cerrar edición" : "✎ Editar perfil / Foto"}
                    </button>
                  )}
                  <select
                    value={activeAve.id}
                    onChange={(e) => setState((s) => ({ ...s, activeAveId: e.target.value }))}
                    style={{ padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text, fontWeight: 700, fontSize: 13 }}
                  >
                    {state.aves.map((a) => (
                      <option key={a.id} value={a.id}>Cambiar ave: #{a.placa} {a.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              {isEditingAve && canEdit && (
                <form
                  onSubmit={handleSaveAveEdit}
                  style={{
                    marginTop: 16,
                    padding: 16,
                    borderRadius: 14,
                    background: elevatedBg,
                    border: "1px solid rgba(59,130,246,0.45)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <strong style={{ fontSize: 15, color: "#60a5fa" }}>Editar Datos y Foto de la Placa</strong>
                    <span style={{ fontSize: 12, color: muted }}>Los cambios se guardan al pulsar "Guardar cambios"</span>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14, padding: 12, borderRadius: 12, background: cardBg, border: `1px solid ${border}` }}>
                    <img
                      src={previewEditSrc}
                      alt="Vista previa"
                      onError={(e) => {
                        e.currentTarget.src = makeBirdSvgDataUrl(editAveForm.plumaje, editAveForm.sexo);
                      }}
                      style={{ width: 72, height: 72, borderRadius: 14, objectFit: "cover", border: `1px solid ${border}`, background: elevatedBg }}
                    />
                    <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: 8 }}>
                      <label style={{ fontSize: 12, fontWeight: 700 }}>
                        Actualizar imagen (cámara o galería):
                        <input type="file" accept="image/*" onChange={handleEditPhotoUpload} style={{ display: "block", marginTop: 4, fontSize: 12 }} />
                      </label>
                      <input
                        placeholder="O escribe ruta/URL de imagen (ej. /aves/641.png o https://...)"
                        value={editAveForm.fotoUrl}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, fotoUrl: e.target.value }))}
                        style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: elevatedBg, color: text, fontSize: 12 }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
                    <label style={{ fontSize: 12, color: muted }}>
                      Placa / ID
                      <input
                        required
                        value={editAveForm.placa}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, placa: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Nombre
                      <input
                        value={editAveForm.nombre}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, nombre: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Sexo
                      <select
                        value={editAveForm.sexo}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, sexo: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      >
                        <option value="Gallo">Gallo</option>
                        <option value="Pollo">Pollo</option>
                        <option value="Gallina">Gallina</option>
                        <option value="Polla">Polla</option>
                      </select>
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Plumaje
                      <select
                        value={editAveForm.plumaje}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, plumaje: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      >
                        <option value="Gallino">Gallino</option>
                        <option value="Giro">Giro</option>
                        <option value="Cenizo">Cenizo</option>
                        <option value="Pinto">Pinto</option>
                        <option value="Indio">Indio</option>
                        <option value="Jabao">Jabao</option>
                        <option value="Negro">Negro</option>
                      </select>
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Estado
                      <select
                        value={editAveForm.estado}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, estado: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      >
                        <option value="Cuido">Cuido</option>
                        <option value="Ganó">Ganó</option>
                        <option value="Descanso">Descanso</option>
                        <option value="Cría">Cría</option>
                        <option value="Reproductor">Reproductor</option>
                      </select>
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Galpón
                      <select
                        value={editAveForm.galpon}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, galpon: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      >
                        <option value="Galpón A">Galpón A</option>
                        <option value="Galpón B">Galpón B</option>
                        <option value="Galpón C">Galpón C</option>
                        <option value="Galpón D">Galpón D</option>
                      </select>
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Marcaje
                      <input
                        type="number"
                        min={0}
                        max={15}
                        value={editAveForm.marcaje}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, marcaje: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Año
                      <input
                        type="number"
                        value={editAveForm.anio}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, anio: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Castador
                      <input
                        value={editAveForm.castador}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, castador: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Placa Padre
                      <input
                        value={editAveForm.padreId}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, padreId: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Placa Madre
                      <input
                        value={editAveForm.madreId}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, madreId: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                      />
                    </label>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => setIsEditingAve(false)}
                      style={{ padding: "8px 14px", borderRadius: 10, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 700, fontSize: 13, cursor: "pointer" }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      style={{ padding: "8px 16px", borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}
                    >
                      Guardar cambios
                    </button>
                  </div>
                </form>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginTop: 14 }}>
                <div style={{ padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}` }}>
                  <div style={{ fontSize: 11, color: muted, fontWeight: 600 }}>RÉCORD</div>
                  <div style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>{activeRecord.textoCorto}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}` }}>
                  <div style={{ fontSize: 11, color: muted, fontWeight: 600 }}>PROMEDIO</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: "#4ade80", marginTop: 2 }}>{activeRecord.promedio}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}` }}>
                  <div style={{ fontSize: 11, color: muted, fontWeight: 600 }}>PESO ACTUAL</div>
                  <div style={{ fontSize: 16, fontWeight: 900, marginTop: 3 }}>{formatPeso(activeAve.pesos?.[activeAve.pesos.length - 1])}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}` }}>
                  <div style={{ fontSize: 11, color: muted, fontWeight: 600 }}>CONSANGUINIDAD</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: activeCons.pct >= 12.5 ? "#f87171" : "#60a5fa", marginTop: 2 }}>
                    {activeCons.pct}%
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}`, fontSize: 13 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>Genealogía y Línea</div>
                <div style={{ color: muted }}>
                  Padre: <strong style={{ color: text }}>{activeAve.padreId ? `#${activeAve.padreId} (${avesMap.get(activeAve.padreId)?.nombre || "Ancestro"})` : "No registrado"}</strong> ·{" "}
                  Madre: <strong style={{ color: text }}>{activeAve.madreId ? `#${activeAve.madreId} (${avesMap.get(activeAve.madreId)?.nombre || "Ancestro"})` : "No registrada"}</strong>
                  {activeCons.commonAncestors.length > 0 && (
                    <span> · Ancestro común: <strong style={{ color: "#fbbf24" }}>{activeCons.commonAncestors.map((c) => `${c.nombre} (${c.id})`).join(", ")}</strong></span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 18, boxShadow: shadow }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <strong style={{ fontSize: 16 }}>Cuido y Control de Peso (Lb · Oz · Décimas)</strong>
                {pesoAlerta1Oz && (
                  <span style={{ background: "rgba(220,38,38,0.2)", color: "#f87171", border: "1px solid rgba(239,68,68,0.4)", padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
                    ⚠ Variación de {pesoAlerta1Oz} oz (&ge; 1 oz)
                  </span>
                )}
              </div>

              <form onSubmit={handleSavePeso} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12 }}>
                {[
                  { label: "Lb", key: "lb", min: 0, max: 10 },
                  { label: "Oz", key: "oz", min: 0, max: 15 },
                  { label: "Déc", key: "dec", min: 0, max: 9 },
                ].map((unit) => (
                  <div key={unit.key} style={{ display: "flex", alignItems: "center", gap: 6, background: elevatedBg, padding: "6px 10px", borderRadius: 10, border: `1px solid ${border}` }}>
                    <span style={{ fontSize: 12, color: muted, fontWeight: 600 }}>{unit.label}</span>
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => setCuidoForm((prev) => ({ ...prev, [unit.key]: Math.max(unit.min, Number(prev[unit.key]) - 1) }))}
                      style={{ width: 28, height: 28, borderRadius: 7, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 800, cursor: "pointer" }}
                    >
                      -
                    </button>
                    <strong style={{ minWidth: 20, textAlign: "center", fontSize: 15 }}>{cuidoForm[unit.key]}</strong>
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => setCuidoForm((prev) => ({ ...prev, [unit.key]: Math.min(unit.max, Number(prev[unit.key]) + 1) }))}
                      style={{ width: 28, height: 28, borderRadius: 7, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 800, cursor: "pointer" }}
                    >
                      +
                    </button>
                  </div>
                ))}
                <input
                  value={cuidoForm.notaPeso}
                  onChange={(e) => setCuidoForm((prev) => ({ ...prev, notaPeso: e.target.value }))}
                  placeholder="Nota del pesaje..."
                  style={{ flex: 1, minWidth: 160, padding: "9px 12px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }}
                />
                {canEdit && (
                  <button type="submit" style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                    Guardar peso
                  </button>
                )}
              </form>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {(activeAve.pesos || []).map((p, idx) => (
                  <div key={idx} style={{ padding: "8px 12px", borderRadius: 10, background: elevatedBg, border: `1px solid ${border}`, fontSize: 13 }}>
                    <strong>{p.fecha}:</strong> <span style={{ color: "#60a5fa", fontWeight: 700 }}>{formatPeso(p)}</span> {p.nota ? <span style={{ color: muted }}>· {p.nota}</span> : ""}
                  </div>
                ))}
              </div>

              <WeightSparkline pesos={activeAve.pesos} isDark={isDark} />
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 18, boxShadow: shadow }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <strong style={{ fontSize: 16 }}>Récord de Peleas (incluye Nulas)</strong>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, showPeleaModal: true }))}
                    style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}
                  >
                    + Registrar pelea
                  </button>
                )}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 13, color: muted, marginBottom: 12 }}>
                <span>Victorias: <strong style={{ color: "#4ade80" }}>{activeRecord.v}</strong></span>
                <span>· Derrotas: <strong style={{ color: "#f87171" }}>{activeRecord.d}</strong></span>
                <span>· Tablas: <strong style={{ color: "#fbbf24" }}>{activeRecord.t}</strong></span>
                <span>· Nulas: <strong style={{ color: text }}>{activeRecord.n}</strong></span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(activeAve.peleas || []).length === 0 && (
                  <div style={{ fontSize: 13, color: muted, padding: 10, borderRadius: 10, background: elevatedBg }}>Sin combates registrados todavía.</div>
                )}
                {(activeAve.peleas || []).map((p) => {
                  const resStyle = getStatusStyle(p.resultado);
                  return (
                    <div key={p.id} style={{ padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}`, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 13 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 800, padding: "3px 9px", borderRadius: 999, background: resStyle.bg, color: resStyle.color }}>{p.resultado}</span>
                        <strong>vs {p.oponente}</strong>
                      </div>
                      <div style={{ color: muted }}>
                        {p.coliseo} ({p.torneo}) · {p.tiempo} · <strong style={{ color: text }}>{p.apuesta}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 18, boxShadow: shadow }}>
              <strong style={{ display: "block", fontSize: 16, marginBottom: 10 }}>Bitácora y Chat del Ave</strong>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                {(activeAve.chat || []).length === 0 && (
                  <div style={{ fontSize: 13, color: muted }}>No hay mensajes en el historial de esta ave.</div>
                )}
                {(activeAve.chat || []).map((m, i) => (
                  <div key={i} style={{ padding: "10px 12px", borderRadius: 12, background: elevatedBg, border: `1px solid ${border}`, fontSize: 13 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <strong style={{ color: "#60a5fa" }}>{m.autor}</strong>
                      <span style={{ fontSize: 11, color: muted }}>{m.hora}</span>
                    </div>
                    <div>{m.texto}</div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendChat} style={{ display: "flex", gap: 8 }}>
                <input
                  value={cuidoForm.chatMsg}
                  onChange={(e) => setCuidoForm((prev) => ({ ...prev, chatMsg: e.target.value }))}
                  placeholder="Escribir nota en el chat del ave..."
                  style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }}
                />
                <button type="submit" style={{ padding: "10px 16px", borderRadius: 10, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Enviar
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ======================== 3. CRUCES ======================== */}
        {state.tab === "cruces" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, boxShadow: shadow }}>
              <div style={{ fontWeight: 900, fontSize: 18 }}>Laboratorio de Cruces y Consanguinidad</div>
              <div style={{ fontSize: 13, color: muted, marginTop: 2 }}>
                Evaluación automática de efectividad de cría y coeficiente de consanguinidad por pareja.
              </div>
            </div>

            {crucesRecomendados.map(({ hen, options }) => (
              <div key={hen.id} style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 16, boxShadow: shadow }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, marginBottom: 12, borderBottom: `1px solid ${border}` }}>
                  <img
                    src={getBirdImageSrc(hen)}
                    alt={hen.nombre}
                    style={{ width: 52, height: 52, borderRadius: 14, objectFit: "cover", border: "2px solid rgba(168,85,247,0.45)", background: elevatedBg }}
                  />
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#c084fc", textTransform: "uppercase" }}>Madre · Placa #{hen.placa}</span>
                    <div style={{ fontWeight: 900, fontSize: 17 }}>{hen.nombre} <span style={{ fontSize: 13, fontWeight: 500, color: muted }}>({hen.plumaje} · {hen.castador})</span></div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
                  {options.map((opt) => {
                    const consColor = opt.cons.pct >= 12.5 ? "#f87171" : opt.cons.pct > 0 ? "#fbbf24" : "#4ade80";
                    return (
                      <div key={opt.macho.id} style={{ padding: 12, borderRadius: 14, background: elevatedBg, border: `1px solid ${border}`, display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <img
                            src={getBirdImageSrc(opt.macho)}
                            alt={opt.macho.nombre}
                            style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover", border: `1px solid ${border}` }}
                          />
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 14 }}>#{opt.macho.placa} · {opt.macho.nombre}</div>
                            <div style={{ fontSize: 12, color: muted }}>{opt.macho.plumaje} · {opt.hijosCount} hijos registrados</div>
                          </div>
                        </div>

                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                            <span style={{ color: muted }}>Efectividad cría</span>
                            <strong style={{ color: "#4ade80" }}>{opt.efectividad}%</strong>
                          </div>
                          <div style={{ height: 6, borderRadius: 999, background: cardBg, overflow: "hidden" }}>
                            <div style={{ width: `${opt.efectividad}%`, height: "100%", background: "#22c55e" }} />
                          </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                          <span style={{ color: muted }}>Consanguinidad estimada</span>
                          <strong style={{ color: consColor }}>{opt.cons.pct}%</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ======================== 4. COLISEO ======================== */}
        {state.tab === "coliseo" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 18, boxShadow: shadow }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#60a5fa", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Rendimiento en Valla
                  </div>
                  <div style={{ fontWeight: 900, fontSize: 28, marginTop: 2 }}>
                    Promedio Oficial: <span style={{ color: "#4ade80" }}>{globalStats.promedio}</span>
                  </div>
                  <div style={{ fontSize: 12, color: muted }}>
                    Fórmula oficial: V &divide; (V + D) &times; 1000
                  </div>
                </div>

                <select
                  value={state.torneoFilter}
                  onChange={(e) => setState((s) => ({ ...s, torneoFilter: e.target.value }))}
                  style={{ padding: "9px 12px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text, fontWeight: 700 }}
                >
                  <option value="TODOS">Torneo / Pool: Todos</option>
                  <option value="Copa Diciembre">Copa Diciembre</option>
                  <option value="Pool Apertura">Pool Apertura</option>
                </select>
              </div>

              <div style={{ height: 10, borderRadius: 999, background: elevatedBg, overflow: "hidden", marginBottom: 16 }}>
                <div style={{ width: `${Math.min(100, globalStats.promedio / 10)}%`, height: "100%", background: "linear-gradient(90deg, #2563eb, #22c55e)" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
                {[
                  { label: "Victorias", value: globalStats.v, color: "#4ade80" },
                  { label: "Derrotas", value: globalStats.d, color: "#f87171" },
                  { label: "Tablas", value: globalStats.t, color: "#fbbf24" },
                  { label: "Nulas", value: globalStats.n, color: "#94a3b8" },
                ].map((item) => (
                  <div key={item.label} style={{ padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}`, textAlign: "center" }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: item.color }}>{item.value}</div>
                    <div style={{ fontSize: 12, color: muted, fontWeight: 600 }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 18, boxShadow: shadow }}>
              <strong style={{ display: "block", fontSize: 16, marginBottom: 12 }}>Historial de Combates ({globalStats.combates.length})</strong>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {globalStats.combates.map((c) => {
                  const resStyle = getStatusStyle(c.resultado);
                  return (
                    <div key={c.id} style={{ padding: 12, borderRadius: 12, background: elevatedBg, border: `1px solid ${border}`, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <img src={c.aveFoto} alt={c.aveNombre} style={{ width: 40, height: 40, borderRadius: 10, objectFit: "cover" }} />
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 14 }}>
                            #{c.avePlaca} {c.aveNombre} <span style={{ fontWeight: 500, color: muted }}>vs</span> {c.oponente}
                          </div>
                          <div style={{ fontSize: 12, color: muted }}>
                            {c.coliseo} · {c.torneo} · {c.fecha} · {c.tiempo}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 800, fontSize: 13 }}>{c.apuesta}</span>
                        <span style={{ fontSize: 12, fontWeight: 800, padding: "4px 10px", borderRadius: 999, background: resStyle.bg, color: resStyle.color }}>
                          {c.resultado}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================== 5. EQUIPO ======================== */}
        {state.tab === "equipo" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 18, padding: 18, boxShadow: shadow, display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <div style={{ fontWeight: 900, fontSize: 18 }}>Control de Acceso y Equipo de Traba</div>
                <p style={{ fontSize: 13, color: muted, margin: "4px 0 0 0" }}>
                  Ingresa un código de 6 dígitos para cambiar el nivel de permisos en el dispositivo sin necesidad de correo ni contraseña.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
                {[
                  { code: "482910", role: "Cuido", desc: "Registra pesos, trabajos, peleas y chat", active: state.role === "cuido" },
                  { code: "915004", role: "Solo lectura", desc: "Consulta inventario, ficha y coliseo", active: state.role === "lectura" },
                  { code: "770123", role: "Personalizado", desc: "Gestión operativa con edición activa", active: state.role === "personalizado" },
                  { code: "Otro / Maestro", role: "Administrador", desc: "Control total de traba y equipo", active: state.role === "administrador" },
                ].map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => setState((s) => ({ ...s, accessCodeInput: item.code.replace(/\D/g, "") }))}
                    style={{
                      textAlign: "left",
                      padding: 12,
                      borderRadius: 12,
                      border: `1px solid ${item.active ? "#3b82f6" : border}`,
                      background: item.active ? "rgba(37,99,235,0.14)" : elevatedBg,
                      color: text,
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ fontSize: 14 }}>{item.role}</strong>
                      <span style={{ fontSize: 11, fontWeight: 800, color: "#60a5fa" }}>{item.code}</span>
                    </div>
                    <div style={{ fontSize: 12, color: muted, marginTop: 4 }}>{item.desc}</div>
                  </button>
                ))}
              </div>

              <form onSubmit={handleCodeUnlock} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <input
                  value={state.accessCodeInput}
                  onChange={(e) => setState((s) => ({ ...s, accessCodeInput: e.target.value }))}
                  placeholder="Código de 6 dígitos"
                  maxLength={6}
                  style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text, fontWeight: 700, letterSpacing: "0.12em" }}
                />
                <button type="submit" style={{ padding: "10px 16px", borderRadius: 10, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Aplicar código
                </button>
              </form>

              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, paddingTop: 12, borderTop: `1px solid ${border}`, fontSize: 13 }}>
                <div>
                  Respaldo: <strong style={{ color: state.online ? "#4ade80" : "#fbbf24" }}>{state.online ? "Activo y sincronizado" : "Modo local sin conexión"}</strong> · Edición:{" "}
                  <strong>{canEdit ? "Habilitada" : "Bloqueada (Solo lectura)"}</strong>
                </div>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  style={{ padding: "8px 14px", borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text, fontWeight: 700, cursor: "pointer", fontSize: 12 }}
                >
                  Restaurar datos demo iniciales
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ======================== MODAL NUEVA AVE ======================== */}
      {state.showNewAveModal && canEdit && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <form onSubmit={handleCreateAve} style={{ width: "100%", maxWidth: 460, background: cardBg, color: text, borderRadius: 18, padding: 20, border: `1px solid ${border}`, boxShadow: shadow, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontWeight: 900, fontSize: 18 }}>Registrar Nueva Ave</div>
            <input required placeholder="Placa / ID (ej. 805)" value={newAve.placa} onChange={(e) => setNewAve((p) => ({ ...p, placa: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }} />
            <input placeholder="Nombre (ej. Tornado)" value={newAve.nombre} onChange={(e) => setNewAve((p) => ({ ...p, nombre: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <select value={newAve.sexo} onChange={(e) => setNewAve((p) => ({ ...p, sexo: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }}>
                <option value="Gallo">Gallo</option>
                <option value="Pollo">Pollo</option>
                <option value="Gallina">Gallina</option>
                <option value="Polla">Polla</option>
              </select>
              <select value={newAve.plumaje} onChange={(e) => setNewAve((p) => ({ ...p, plumaje: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }}>
                <option value="Gallino">Gallino</option>
                <option value="Giro">Giro</option>
                <option value="Cenizo">Cenizo</option>
                <option value="Pinto">Pinto</option>
                <option value="Indio">Indio</option>
                <option value="Jabao">Jabao</option>
                <option value="Negro">Negro</option>
              </select>
            </div>
            <input placeholder="Ruta o URL de foto (opcional)" value={newAve.fotoUrl} onChange={(e) => setNewAve((p) => ({ ...p, fotoUrl: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }} />
            <label style={{ fontSize: 12, color: muted, padding: 10, borderRadius: 10, border: `1px dashed ${border}`, background: elevatedBg }}>
              Subir foto desde cámara o galería:
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: "block", marginTop: 6 }} />
            </label>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
              <button type="button" onClick={() => setState((s) => ({ ...s, showNewAveModal: false }))} style={{ padding: "9px 14px", borderRadius: 10, border: `1px solid ${border}`, background: "transparent", color: text, cursor: "pointer" }}>
                Cancelar
              </button>
              <button type="submit" style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Guardar ave
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================== MODAL REGISTRAR PELEA ======================== */}
      {state.showPeleaModal && canEdit && activeAve && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <form onSubmit={handleAddPelea} style={{ width: "100%", maxWidth: 440, background: cardBg, color: text, borderRadius: 18, padding: 20, border: `1px solid ${border}`, boxShadow: shadow, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontWeight: 900, fontSize: 18 }}>Registrar pelea — #{activeAve.placa}</div>
            <select value={newPelea.resultado} onChange={(e) => setNewPelea((p) => ({ ...p, resultado: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }}>
              <option value="Ganó">Ganó</option>
              <option value="Perdió">Perdió</option>
              <option value="Tabla">Tabla</option>
              <option value="Nula">Nula</option>
            </select>
            <input required placeholder="Oponente / Traba rival" value={newPelea.oponente} onChange={(e) => setNewPelea((p) => ({ ...p, oponente: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }} />
            <input placeholder="Coliseo" value={newPelea.coliseo} onChange={(e) => setNewPelea((p) => ({ ...p, coliseo: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }} />
            <input placeholder="Torneo o pool" value={newPelea.torneo} onChange={(e) => setNewPelea((p) => ({ ...p, torneo: e.target.value }))} style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: elevatedBg, color: text }} />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
              <button type="button" onClick={() => setState((s) => ({ ...s, showPeleaModal: false }))} style={{ padding: "9px 14px", borderRadius: 10, border: `1px solid ${border}`, background: "transparent", color: text, cursor: "pointer" }}>
                Cancelar
              </button>
              <button type="submit" style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Guardar pelea
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================== BARRA INFERIOR ======================== */}
      <nav
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: isDark ? "rgba(19,28,49,0.95)" : "rgba(255,255,255,0.95)",
          backdropFilter: "blur(10px)",
          borderTop: `1px solid ${border}`,
          zIndex: 25,
        }}
      >
        <div style={{ maxWidth: 980, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(5, 1fr)" }}>
          {[
            { id: "inventario", label: "Inventario" },
            { id: "ficha", label: "Ficha" },
            { id: "cruces", label: "Cruces" },
            { id: "coliseo", label: "Coliseo" },
            { id: "equipo", label: "Equipo" },
          ].map((item) => {
            const active = state.tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setState((s) => ({ ...s, tab: item.id }))}
                style={{
                  padding: "10px 4px 11px",
                  border: "none",
                  background: active ? "rgba(59,130,246,0.1)" : "transparent",
                  color: active ? "#3b82f6" : muted,
                  fontWeight: active ? 800 : 600,
                  fontSize: 11,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                  cursor: "pointer",
                }}
              >
                <NavIcon id={item.id} active={active} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
