import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "trabapro_prototipo_v6";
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
    if (activeAve && activeAve.pesos?.length) {
      const last = activeAve.pesos[activeAve.pesos.length - 1];
      setCuidoForm((prev) => ({
        ...prev,
        lb: last.lb,
        oz: last.oz,
        dec: last.dec,
      }));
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
        const compressed = canvas.toDataURL("image/jpeg", 0.8);
        setNewAve((prev) => ({ ...prev, fotoUrl: compressed }));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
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
  const activeRecord = activeAve ?
