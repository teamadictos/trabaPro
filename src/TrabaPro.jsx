import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "trabapro_state_v1";
const LOGO_SRC = "/logo.png";
const FEMALE_BOTTOM_BORDER = "3px solid #ec4899";

const SALUD_CATEGORIAS = [
  { key: "vacunas", label: "Vacunas" },
  { key: "vitamina", label: "Vitamina" },
  { key: "tratamiento", label: "Tratamiento" },
  { key: "desparasitante", label: "Desparasitante" },
];

const DEFAULT_AVE_PHOTOS = {
  "ave-109": "/aves/109.png",
  "ave-202": "/aves/202.png",
  "ave-219": "/aves/219.png",
  "ave-528": "/aves/528.png",
  "ave-641": "/aves/641.png",
  "ave-712": "/aves/712.png",
  "109": "/aves/109.png",
  "202": "/aves/202.png",
  "219": "/aves/219.png",
  "528": "/aves/528.png",
  "641": "/aves/641.png",
  "712": "/aves/712.png",
};

const ESTADOS_AVE = [
  { value: "Entrenamiento", label: "Entrenamiento", color: "#2563eb" },
  { value: "Cuido", label: "Cuido", color: "#16a34a" },
  { value: "Descanso", label: "Descanso", color: "#d97706" },
  { value: "Cría", label: "Cría", color: "#8b5cf6" },
  { value: "Baja", label: "Baja", color: "#dc2626" },
];

function createEmptySalud() {
  return {
    vacunas: { aplicado: false, fecha: "", detalle: "" },
    vitamina: { aplicado: false, fecha: "", detalle: "" },
    tratamiento: { aplicado: false, fecha: "", detalle: "" },
    desparasitante: { aplicado: false, fecha: "", detalle: "" },
  };
}

function normalizeSalud(rawSalud) {
  const base = createEmptySalud();
  if (!rawSalud || typeof rawSalud !== "object") return base;
  const next = { ...base };
  SALUD_CATEGORIAS.forEach(({ key }) => {
    const item = rawSalud[key];
    if (item && typeof item === "object") {
      next[key] = {
        aplicado: Boolean(item.aplicado),
        fecha: item.fecha ? String(item.fecha) : "",
        detalle: item.detalle ? String(item.detalle) : "",
      };
    } else if (typeof item === "boolean") {
      next[key] = {
        aplicado: item,
        fecha: item ? "2026-12-01" : "",
        detalle: "",
      };
    }
  });
  return next;
}

const INITIAL_AVES = [
  {
    id: "ave-641",
    placa: "641",
    nombre: "Ciclón Giro",
    sexo: "Gallo",
    plumaje: "Cenizo",
    marcaje: 7,
    castador: "PROPIO",
    estado: "Entrenamiento",
    galpon: "Galpón A",
    anio: "2025",
    fotoUrl: "/aves/641.png",
    padreId: "ave-528",
    madreId: "ave-219",
    abueloPaternoId: "ave-712",
    abuelaPaternaId: "ave-202",
    abueloMaternoId: "ave-109",
    abuelaMaternaId: "",
    salud: {
      vacunas: { aplicado: true, fecha: "2026-10-12", detalle: "Newcastle + Viruela" },
      vitamina: { aplicado: true, fecha: "2026-12-04", detalle: "Complejo B + electrolitos" },
      tratamiento: { aplicado: false, fecha: "", detalle: "" },
      desparasitante: { aplicado: true, fecha: "2026-11-18", detalle: "Levamisol oral" },
    },
    pesos: [
      { fecha: "2026-11-28", lb: 4, oz: 2, dec: 0, nota: "Inicio de cuido" },
      { fecha: "2026-12-05", lb: 4, oz: 1, dec: 5, nota: "Topón suave" },
      { fecha: "2026-12-12", lb: 4, oz: 3, dec: 2, nota: "Buen aire y firmeza" },
    ],
    peleas: [
      {
        id: "p-1",
        fecha: "2026-03-14",
        resultado: "Ganó",
        oponente: "Relámpago #118",
        coliseo: "Coliseo Gallístico del Norte",
        torneo: "Copa Apertura",
        tiempo: "6m 20s",
        apuesta: "$250",
      },
      {
        id: "p-2",
        fecha: "2026-06-21",
        resultado: "Ganó",
        oponente: "Furia Jabao #84",
        coliseo: "Gallera Central",
        torneo: "Clásico de Verano",
        tiempo: "4m 55s",
        apuesta: "$400",
      },
    ],
    chat: [
      { autor: "Joel Reyes", hora: "08:15", texto: "Completó 12 minutos de suelta sin jadeo." },
      { autor: "Don Tomás", hora: "16:40", texto: "Revisar uña derecha antes del próximo careo." },
    ],
  },
  {
    id: "ave-528",
    placa: "528",
    nombre: "Titán Gallino",
    sexo: "Gallo",
    plumaje: "Giro",
    marcaje: 4,
    castador: "PROPIO",
    estado: "Cría",
    galpon: "Galpón B",
    anio: "2024",
    fotoUrl: "/aves/528.png",
    padreId: "ave-712",
    madreId: "ave-202",
    abueloPaternoId: "",
    abuelaPaternaId: "",
    abueloMaternoId: "",
    abuelaMaternaId: "",
    salud: {
      vacunas: { aplicado: true, fecha: "2026-09-20", detalle: "Refuerzo anual" },
      vitamina: { aplicado: true, fecha: "2026-12-01", detalle: "Vitamina E + Selenio" },
      tratamiento: { aplicado: false, fecha: "", detalle: "" },
      desparasitante: { aplicado: true, fecha: "2026-11-10", detalle: "Ivermectina" },
    },
    pesos: [{ fecha: "2026-12-01", lb: 4, oz: 5, dec: 0, nota: "Semental activo" }],
    peleas: [
      {
        id: "p-3",
        fecha: "2025-05-10",
        resultado: "Ganó",
        oponente: "Centella #90",
        coliseo: "Coliseo Gallístico del Norte",
        torneo: "Torneo de Campeones",
        tiempo: "8m 10s",
        apuesta: "$500",
      },
      {
        id: "p-4",
        fecha: "2025-09-18",
        resultado: "Tabla",
        oponente: "Sombra #212",
        coliseo: "Gallera Central",
        torneo: "Copa Otoño",
        tiempo: "15m 00s",
        apuesta: "$300",
      },
    ],
    chat: [{ autor: "Joel Reyes", hora: "07:30", texto: "Buena fertilidad en lote de reproductoras." }],
  },
  {
    id: "ave-219",
    placa: "219",
    nombre: "Dama Ceniza",
    sexo: "Gallina",
    plumaje: "Pinto",
    marcaje: 7,
    castador: "Don Tomás",
    estado: "Cría",
    galpon: "Galpón C",
    anio: "2024",
    fotoUrl: "/aves/219.png",
    padreId: "ave-109",
    madreId: "",
    abueloPaternoId: "",
    abuelaPaternaId: "",
    abueloMaternoId: "",
    abuelaMaternaId: "",
    salud: {
      vacunas: { aplicado: true, fecha: "2026-10-05", detalle: "Vacuna reproductora" },
      vitamina: { aplicado: false, fecha: "", detalle: "" },
      tratamiento: { aplicado: false, fecha: "", detalle: "" },
      desparasitante: { aplicado: true, fecha: "2026-11-15", detalle: "Desparasitación preventiva" },
    },
    pesos: [{ fecha: "2026-12-02", lb: 3, oz: 12, dec: 0, nota: "Postura estable" }],
    peleas: [],
    chat: [{ autor: "Don Tomás", hora: "09:00", texto: "Excelente línea materna de corte rápido." }],
  },
  {
    id: "ave-712",
    placa: "712",
    nombre: "Trueno Indio",
    sexo: "Gallo",
    plumaje: "Negro",
    marcaje: 2,
    castador: "Reyes",
    estado: "Descanso",
    galpon: "Galpón B",
    anio: "2023",
    fotoUrl: "/aves/712.png",
    padreId: "",
    madreId: "",
    abueloPaternoId: "",
    abuelaPaternaId: "",
    abueloMaternoId: "",
    abuelaMaternaId: "",
    salud: {
      vacunas: { aplicado: true, fecha: "2026-08-14", detalle: "Esquema completo" },
      vitamina: { aplicado: true, fecha: "2026-11-22", detalle: "Recuperación de pluma" },
      tratamiento: { aplicado: true, fecha: "2026-11-24", detalle: "Pomada podal" },
      desparasitante: { aplicado: false, fecha: "", detalle: "" },
    },
    pesos: [{ fecha: "2026-11-20", lb: 4, oz: 4, dec: 0, nota: "Descanso post-temporada" }],
    peleas: [
      {
        id: "p-5",
        fecha: "2024-07-04",
        resultado: "Ganó",
        oponente: "Viento #55",
        coliseo: "Coliseo Gallístico del Norte",
        torneo: "Copa Independencia",
        tiempo: "5m 12s",
        apuesta: "$350",
      },
      {
        id: "p-6",
        fecha: "2024-11-22",
        resultado: "Perdió",
        oponente: "Huracán #77",
        coliseo: "Gallera Central",
        torneo: "Cierre de Año",
        tiempo: "9m 40s",
        apuesta: "$350",
      },
    ],
    chat: [],
  },
  {
    id: "ave-202",
    placa: "202",
    nombre: "Perla Giro",
    sexo: "Gallina",
    plumaje: "Cenizo",
    marcaje: 4,
    castador: "PROPIO",
    estado: "Cría",
    galpon: "Galpón C",
    anio: "2023",
    fotoUrl: "/aves/202.png",
    padreId: "",
    madreId: "",
    abueloPaternoId: "",
    abuelaPaternaId: "",
    abueloMaternoId: "",
    abuelaMaternaId: "",
    salud: createEmptySalud(),
    pesos: [{ fecha: "2026-11-25", lb: 3, oz: 10, dec: 0, nota: "Madre base" }],
    peleas: [],
    chat: [],
  },
  {
    id: "ave-109",
    placa: "109",
    nombre: "Cometa Jabao",
    sexo: "Gallo",
    plumaje: "Jabao",
    marcaje: 7,
    castador: "Don Tomás",
    estado: "Entrenamiento",
    galpon: "Galpón A",
    anio: "2024",
    fotoUrl: "/aves/109.png",
    padreId: "",
    madreId: "",
    abueloPaternoId: "",
    abuelaPaternaId: "",
    abueloMaternoId: "",
    abuelaMaternaId: "",
    salud: {
      vacunas: { aplicado: true, fecha: "2026-10-01", detalle: "Newcastle" },
      vitamina: { aplicado: true, fecha: "2026-12-08", detalle: "Tónico vitamínico" },
      tratamiento: { aplicado: false, fecha: "", detalle: "" },
      desparasitante: { aplicado: true, fecha: "2026-11-12", detalle: "Albendazol" },
    },
    pesos: [{ fecha: "2026-12-10", lb: 4, oz: 0, dec: 5, nota: "Trabajando velocidad" }],
    peleas: [
      {
        id: "p-7",
        fecha: "2026-02-15",
        resultado: "Nula",
        oponente: "Ráfaga #19",
        coliseo: "Coliseo Gallístico del Norte",
        torneo: "Exhibición",
        tiempo: "3m 10s",
        apuesta: "",
      },
    ],
    chat: [],
  },
];

const INITIAL_STATE = {
  theme: "dark",
  online: true,
  tab: "inicio",
  trabaNombre: "Traba La Fortaleza",
  usuarioNombre: "Joel Reyes",
  activeRole: "ADMIN",
  activeRoleLabel: "Administrador",
  aves: INITIAL_AVES,
  activeAveId: "ave-641",
  selectedIds: [],
  search: "",
  searchScope: "TODOS",
  sortBy: "PLACA",
  keypadOpen: false,
  sexoFilter: "TODOS",
  estadoFilter: "TODOS",
  galponFilter: "TODOS",
  marcajeFilter: "TODOS",
  yearFilter: "TODOS",
  castadorFilter: "TODOS",
  alertaPesoOnly: false,
  showNewAveModal: false,
  showPeleaModal: false,
};

function isFemaleAve(ave) {
  return ave?.sexo === "Gallina" || ave?.sexo === "Polla";
}

function getEstadoMeta(estado) {
  return (
    ESTADOS_AVE.find((item) => item.value === estado || item.label === estado) || {
      value: estado || "Entrenamiento",
      label: estado || "Entrenamiento",
      color: "#64748b",
    }
  );
}

function getRecordSummary(peleas = []) {
  let v = 0;
  let d = 0;
  let t = 0;
  let n = 0;
  peleas.forEach((p) => {
    if (p.resultado === "Ganó") v += 1;
    else if (p.resultado === "Perdió") d += 1;
    else if (p.resultado === "Tabla") t += 1;
    else if (p.resultado === "Nula") n += 1;
  });
  const totalOficial = v + d + t;
  const promedio = totalOficial > 0 ? ((v + 0.5 * t) / totalOficial).toFixed(3) : ".000";
  return {
    v,
    d,
    t,
    n,
    textoCorto: `${v}-${d}-${t}${n > 0 ? ` (${n}N)` : ""}`,
    promedio,
  };
}

function formatPeso(pesoObj) {
  if (!pesoObj) return "Sin peso";
  const lb = Number(pesoObj.lb || 0);
  const oz = Number(pesoObj.oz || 0);
  const dec = Number(pesoObj.dec || 0);
  return `${lb} lb ${oz} oz .${dec}`;
}

function pesoToTotalOz(pesoObj) {
  if (!pesoObj) return null;
  return Number(pesoObj.lb || 0) * 16 + Number(pesoObj.oz || 0) + Number(pesoObj.dec || 0) / 10;
}

function getPesoDiffOz(pesos = []) {
  if (!Array.isArray(pesos) || pesos.length < 2) return null;
  const prev = pesoToTotalOz(pesos[pesos.length - 2]);
  const curr = pesoToTotalOz(pesos[pesos.length - 1]);
  if (prev === null || curr === null) return null;
  return curr - prev;
}

function parseMontoNumber(raw) {
  if (!raw) return 0;
  const cleaned = String(raw).replace(/[^0-9.-]/g, "");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function formatMoneyTotal(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function makeBirdSvgDataUrl(plumaje = "Giro", sexo = "Gallo") {
  const palette = {
    Giro: "#d97706",
    Gallino: "#2563eb",
    Cenizo: "#64748b",
    Pinto: "#7c3aed",
    Indio: "#b91c1c",
    Jabao: "#ea580c",
    Negro: "#1e293b",
  };
  const accent = palette[plumaje] || "#2563eb";
  const isFemale = sexo === "Gallina" || sexo === "Polla";
  const badge = isFemale ? "H" : "M";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="26" fill="#0f172a"/><circle cx="64" cy="64" r="42" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="3.5"/><path d="M40 76c8-18 24-28 42-26-4 12-14 22-28 26l-14 8z" fill="${accent}" fill-opacity="0.45"/><text x="64" y="73" text-anchor="middle" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="900">${badge}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getDefaultPngForAve(ave) {
  if (!ave) return "";
  const cleanId = ave.id ? String(ave.id).trim() : "";
  const cleanPlaca = ave.placa ? String(ave.placa).trim() : "";
  if (cleanId && DEFAULT_AVE_PHOTOS[cleanId]) return DEFAULT_AVE_PHOTOS[cleanId];
  if (cleanPlaca && DEFAULT_AVE_PHOTOS[cleanPlaca]) return DEFAULT_AVE_PHOTOS[cleanPlaca];
  if (cleanPlaca) return `/aves/${cleanPlaca}.png`;
  return "";
}

function getBirdImageSrc(ave) {
  if (!ave) return makeBirdSvgDataUrl("Giro", "Gallo");
  const customPhoto = ave.fotoUrl || ave.foto || ave.imagen || "";
  if (typeof customPhoto === "string" && customPhoto.trim().length > 0) {
    return customPhoto.trim();
  }
  const defaultPng = getDefaultPngForAve(ave);
  if (defaultPng) return defaultPng;
  return makeBirdSvgDataUrl(ave.plumaje, ave.sexo);
}

function estimateInbreedingPct(ave, avesMap) {
  if (!ave) return 0;
  const collectAncestors = (birdId, depth = 1, acc = new Map()) => {
    if (!birdId || depth > 3) return acc;
    const b = avesMap.get(String(birdId));
    if (!b) return acc;
    const parents = [b.padreId, b.madreId];
    parents.forEach((pid) => {
      if (!pid) return;
      const key = String(pid);
      const prev = acc.get(key);
      if (!prev || depth < prev) acc.set(key, depth);
      collectAncestors(key, depth + 1, acc);
    });
    return acc;
  };
  const pAnc = collectAncestors(ave.padreId, 1, new Map());
  const mAnc = collectAncestors(ave.madreId, 1, new Map());
  let score = 0;
  pAnc.forEach((pDepth, ancId) => {
    if (mAnc.has(ancId)) {
      const mDepth = mAnc.get(ancId);
      score += Math.pow(0.5, pDepth + mDepth + 1) * 100;
    }
  });
  return Number(Math.min(50, score).toFixed(1));
}

function EstadoBadge({ estado, border, surfaceBg, text }) {
  const meta = getEstadoMeta(estado);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        background: surfaceBg,
        border: `1px solid ${border}`,
        color: text,
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: meta.color,
          flexShrink: 0,
        }}
      />
      <span>{meta.label}</span>
    </span>
  );
}

function BottomNavBar({
  tab,
  onSelectTab,
  activeAve,
  isDark,
  border,
  muted,
  text,
}) {
  const navItems = [
    {
      id: "inicio",
      label: "Inicio",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      ),
    },
    {
      id: "inventario",
      label: "Inventario",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
      ),
    },
    {
      id: "cruces",
      label: "Cruces",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="8" r="3" />
          <circle cx="16" cy="16" r="3" />
          <path d="M10.5 10.5l3 3" />
        </svg>
      ),
    },
    {
      id: "coliseo",
      label: "Coliseo",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      ),
    },
    {
      id: "equipo",
      label: "Equipo",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
  ];

  const showFichaChip = Boolean(activeAve) && tab !== "inicio" && tab !== "ficha";

  return (
    <div
      style={{
        position: "fixed",
        bottom: 12,
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(680px, calc(100% - 20px))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        zIndex: 25,
        pointerEvents: "none",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {showFichaChip && (
        <button
          type="button"
          onClick={() => onSelectTab("ficha")}
          style={{
            pointerEvents: "auto",
            minHeight: 36,
            padding: "6px 14px",
            borderRadius: 999,
            border: "1px solid rgba(59, 130, 246, 0.45)",
            background: isDark ? "rgba(15, 23, 42, 0.96)" : "rgba(255, 255, 255, 0.97)",
            color: text,
            fontSize: 12,
            fontWeight: 700,
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.24)",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span style={{ color: "#3b82f6", fontWeight: 800 }}>Ficha activa:</span>
          <span>#{activeAve.placa} · {activeAve.nombre}</span>
        </button>
      )}

      <nav
        aria-label="Navegación principal"
        style={{
          pointerEvents: "auto",
          width: "100%",
          background: isDark ? "rgba(17, 24, 39, 0.95)" : "rgba(255, 255, 255, 0.96)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: `1px solid ${border}`,
          borderRadius: 22,
          boxShadow: isDark
            ? "0 14px 34px rgba(0, 0, 0, 0.58)"
            : "0 10px 26px rgba(15, 23, 42, 0.13)",
          padding: "6px 7px",
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 5,
        }}
      >
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              style={{
                minHeight: 52,
                padding: "7px 4px",
                borderRadius: 15,
                border: active ? "1px solid rgba(59, 130, 246, 0.38)" : "1px solid transparent",
                background: active
                  ? isDark
                    ? "rgba(59, 130, 246, 0.22)"
                    : "rgba(37, 99, 235, 0.12)"
                  : "transparent",
                color: active ? (isDark ? "#60a5fa" : "#2563eb") : muted,
                fontWeight: active ? 800 : 600,
                fontSize: 11.5,
                letterSpacing: "0.01em",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                transition: "all 0.16s ease",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 18 }}>
                {item.icon}
              </span>
              <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>
              <span
                style={{
                  width: active ? 18 : 0,
                  height: 2.5,
                  borderRadius: 999,
                  background: active ? (isDark ? "#60a5fa" : "#2563eb") : "transparent",
                  transition: "all 0.16s ease",
                }}
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function PedigreeNodeCard({
  roleLabel,
  bird,
  rawId,
  onOpenFicha,
  onSelectSlot,
  onClearSlot,
  isSelected = false,
  canEdit = false,
  isEditing = false,
  border,
  cardBg,
  bg,
  text,
  muted,
}) {
  const rec = bird ? getRecordSummary(bird.peleas) : null;
  const hasRef = Boolean(bird || (rawId && String(rawId).trim()));

  return (
    <div
      style={{
        border: isSelected
          ? "1.5px solid #2563eb"
          : bird
          ? `1px solid ${border}`
          : `1px dashed ${border}`,
        borderBottom: isFemaleAve(bird) ? FEMALE_BOTTOM_BORDER : undefined,
        background: cardBg,
        borderRadius: 14,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 0,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {roleLabel}
        </span>
        {bird ? (
          <span style={{ fontSize: 11, fontWeight: 800, color: "#16a34a" }}>#{bird.placa}</span>
        ) : rawId ? (
          <span style={{ fontSize: 11, fontWeight: 700, color: "#d97706" }}>Ref. #{rawId}</span>
        ) : (
          <span style={{ fontSize: 11, color: muted }}>Vacío</span>
        )}
      </div>

      {bird ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <img
            src={getBirdImageSrc(bird)}
            alt={bird.nombre}
            onError={(e) => {
              e.currentTarget.src = makeBirdSvgDataUrl(bird.plumaje, bird.sexo);
            }}
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              objectFit: "cover",
              border: `1px solid ${border}`,
              background: bg,
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {bird.nombre}
            </div>
            <div style={{ fontSize: 11.5, color: muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {bird.plumaje} · {rec ? rec.textoCorto : "0-0-0"}
            </div>
          </div>
        </div>
      ) : rawId ? (
        <div style={{ padding: "8px 10px", borderRadius: 10, background: bg, fontSize: 12, color: text }}>
          Ancestro externo o no listado: <strong>#{rawId}</strong>
        </div>
      ) : (
        <div style={{ padding: "8px 10px", borderRadius: 10, background: bg, fontSize: 12, color: muted }}>
          Sin ancestro asignado
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: "auto", paddingTop: 2 }}>
        {bird && onOpenFicha && (
          <button
            type="button"
            onClick={() => onOpenFicha(bird.id)}
            style={{
              flex: 1,
              minHeight: 38,
              padding: "6px 10px",
              borderRadius: 9,
              border: `1px solid ${border}`,
              background: bg,
              color: text,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Ver ficha
          </button>
        )}
        {isEditing && canEdit && onSelectSlot && (
          <button
            type="button"
            onClick={onSelectSlot}
            style={{
              flex: 1,
              minHeight: 38,
              padding: "6px 10px",
              borderRadius: 9,
              border: isSelected ? "none" : "1px solid #2563eb",
              background: isSelected ? "#2563eb" : "transparent",
              color: isSelected ? "#fff" : "#2563eb",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {isSelected ? "Editando..." : hasRef ? "Cambiar" : "Asignar"}
          </button>
        )}
        {isEditing && canEdit && hasRef && onClearSlot && (
          <button
            type="button"
            onClick={onClearSlot}
            style={{
              minHeight: 38,
              padding: "6px 10px",
              borderRadius: 9,
              border: "1px solid rgba(239, 68, 68, 0.45)",
              background: "transparent",
              color: "#ef4444",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Quitar
          </button>
        )}
      </div>
    </div>
  );
}

function AncestorSelectorField({
  label,
  value,
  onChange,
  candidates,
  emptyLabel = "Sin asignar",
  border,
  bg,
  text,
  muted,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, fontVariantNumeric: "tabular-nums" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: muted }}>{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            style={{
              minHeight: 36,
              padding: "5px 11px",
              borderRadius: 8,
              border: `1px solid ${border}`,
              background: "transparent",
              color: muted,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Limpiar
          </button>
        )}
      </div>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          minHeight: 42,
          padding: "8px 12px",
          borderRadius: 10,
          border: `1px solid ${border}`,
          background: bg,
          color: text,
          fontSize: 13,
          fontWeight: 600,
          width: "100%",
        }}
      >
        <option value="">{emptyLabel}</option>
        {candidates.map((c) => (
          <option key={c.id} value={c.id}>
            #{c.placa} · {c.nombre} ({c.plumaje})
          </option>
        ))}
      </select>
    </div>
  );
}

function ArbolGenealogicoInteractivo({
  ave,
  aves,
  onSelectFicha,
  onSaveLineage,
  onToggleChildLink,
  canEdit = false,
  isDark = false,
  border,
  cardBg,
  bg,
  text,
  muted,
}) {
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("tree");
  const [isEditing, setIsEditing] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("padreId");
  const [childQuery, setChildQuery] = useState("");
  const [draft, setDraft] = useState(() => ({
    padreId: ave.padreId || "",
    madreId: ave.madreId || "",
    abueloPaternoId: ave.abueloPaternoId || "",
    abuelaPaternaId: ave.abuelaPaternaId || "",
    abueloMaternoId: ave.abueloMaternoId || "",
    abuelaMaternaId: ave.abuelaMaternaId || "",
  }));

  useEffect(() => {
    setDraft({
      padreId: ave.padreId || "",
      madreId: ave.madreId || "",
      abueloPaternoId: ave.abueloPaternoId || "",
      abuelaPaternaId: ave.abuelaPaternaId || "",
      abueloMaternoId: ave.abueloMaternoId || "",
      abuelaMaternaId: ave.abuelaMaternaId || "",
    });
    setIsEditing(false);
    setChildQuery("");
  }, [ave]);

  const byId = useMemo(() => {
    const map = new Map();
    aves.forEach((item) => map.set(String(item.id), item));
    return map;
  }, [aves]);

  const resolveBird = (id) => {
    if (!id) return null;
    return byId.get(String(id)) || null;
  };

  const padre = resolveBird(draft.padreId);
  const madre = resolveBird(draft.madreId);

  const abueloPaterno =
    resolveBird(draft.abueloPaternoId) || (padre ? resolveBird(padre.padreId) : null);
  const abuelaPaterna =
    resolveBird(draft.abuelaPaternaId) || (padre ? resolveBird(padre.madreId) : null);
  const abueloMaterno =
    resolveBird(draft.abueloMaternoId) || (madre ? resolveBird(madre.padreId) : null);
  const abuelaMaterna =
    resolveBird(draft.abuelaMaternaId) || (madre ? resolveBird(madre.madreId) : null);

  const rawAbueloPaterno = draft.abueloPaternoId || (padre ? padre.padreId : "");
  const rawAbuelaPaterna = draft.abuelaPaternaId || (padre ? padre.madreId : "");
  const rawAbueloMaterno = draft.abueloMaternoId || (madre ? madre.padreId : "");
  const rawAbuelaMaterna = draft.abuelaMaternaId || (madre ? madre.madreId : "");

  const maleCandidates = useMemo(
    () =>
      aves.filter(
        (item) =>
          item.id !== ave.id && (item.sexo === "Gallo" || item.sexo === "Pollo")
      ),
    [aves, ave.id]
  );

  const femaleCandidates = useMemo(
    () =>
      aves.filter(
        (item) =>
          item.id !== ave.id && isFemaleAve(item)
      ),
    [aves, ave.id]
  );

  const allCandidates = useMemo(
    () => aves.filter((item) => item.id !== ave.id),
    [aves, ave.id]
  );

  const slotMeta = {
    padreId: { label: "Padre", candidates: maleCandidates },
    madreId: { label: "Madre", candidates: femaleCandidates },
    abueloPaternoId: { label: "Abuelo Paterno", candidates: maleCandidates },
    abuelaPaternaId: { label: "Abuela Paterna", candidates: femaleCandidates },
    abueloMaternoId: { label: "Abuelo Materno", candidates: maleCandidates },
    abuelaMaternaId: { label: "Abuela Materna", candidates: femaleCandidates },
  };

  const linkedChildren = useMemo(
    () =>
      aves.filter(
        (item) =>
          String(item.padreId) === String(ave.id) ||
          String(item.madreId) === String(ave.id)
      ),
    [aves, ave.id]
  );

  const candidateChildren = useMemo(() => {
    const q = childQuery.trim().toLowerCase();
    return aves.filter((item) => {
      if (item.id === ave.id) return false;
      if (
        String(item.padreId) === String(ave.id) ||
        String(item.madreId) === String(ave.id)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.placa || "").toLowerCase().includes(q) ||
        String(item.nombre || "").toLowerCase().includes(q) ||
        String(item.plumaje || "").toLowerCase().includes(q)
      );
    });
  }, [aves, ave.id, childQuery]);

  const handleApplyDraft = (e) => {
    e.preventDefault();
    if (!canEdit) return;
    onSaveLineage(ave.id, draft);
    setIsEditing(false);
  };

  const showPaternal = branchFilter === "ALL" || branchFilter === "PATERNAL";
  const showMaternal = branchFilter === "ALL" || branchFilter === "MATERNAL";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, fontVariantNumeric: "tabular-nums" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {[
            { id: "ALL", label: "Todas las ramas" },
            { id: "PATERNAL", label: "Rama Paterna" },
            { id: "MATERNAL", label: "Rama Materna" },
          ].map((b) => {
            const active = branchFilter === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBranchFilter(b.id)}
                style={{
                  minHeight: 38,
                  padding: "7px 13px",
                  borderRadius: 10,
                  border: active ? "1.5px solid #2563eb" : `1px solid ${border}`,
                  background: active ? (isDark ? "rgba(37,99,235,0.2)" : "#eff6ff") : bg,
                  color: active ? "#2563eb" : text,
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                {b.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === "tree" ? "list" : "tree"))}
            style={{
              minHeight: 38,
              padding: "7px 13px",
              borderRadius: 10,
              border: `1px solid ${border}`,
              background: bg,
              color: text,
              fontWeight: 700,
              fontSize: 12.5,
              cursor: "pointer",
            }}
          >
            {viewMode === "tree" ? "Vista generación" : "Vista árbol"}
          </button>

          {canEdit && (
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              style={{
                minHeight: 38,
                padding: "7px 14px",
                borderRadius: 10,
                border: `1px solid ${isEditing ? "#2563eb" : border}`,
                background: isEditing ? "#2563eb" : bg,
                color: isEditing ? "#fff" : text,
                fontWeight: 800,
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              {isEditing ? "Cerrar edición" : "Editar árbol"}
            </button>
          )}
        </div>
      </div>

      {isEditing && canEdit && (
        <form
          onSubmit={handleApplyDraft}
          style={{
            padding: 14,
            borderRadius: 14,
            background: bg,
            border: "1.5px solid #2563eb",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <strong style={{ fontSize: 13.5 }}>Editar Ranura: {slotMeta[selectedSlot]?.label}</strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {Object.entries(slotMeta).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedSlot(key)}
                  style={{
                    minHeight: 34,
                    padding: "5px 10px",
                    borderRadius: 8,
                    border: selectedSlot === key ? "none" : `1px solid ${border}`,
                    background: selectedSlot === key ? "#2563eb" : cardBg,
                    color: selectedSlot === key ? "#fff" : muted,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          <AncestorSelectorField
            label={`Seleccionar ${slotMeta[selectedSlot]?.label || "Ancestro"}`}
            value={draft[selectedSlot] || ""}
            onChange={(val) => setDraft((prev) => ({ ...prev, [selectedSlot]: val }))}
            candidates={slotMeta[selectedSlot]?.candidates || allCandidates}
            border={border}
            bg={cardBg}
            text={text}
            muted={muted}
          />

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              style={{
                minHeight: 40,
                padding: "8px 14px",
                borderRadius: 9,
                border: `1px solid ${border}`,
                background: cardBg,
                color: text,
                fontWeight: 700,
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{
                minHeight: 40,
                padding: "8px 16px",
                borderRadius: 9,
                border: "none",
                background: "#16a34a",
                color: "#fff",
                fontWeight: 800,
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              Guardar linaje
            </button>
          </div>
        </form>
      )}

      {viewMode === "tree" ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase" }}>
              Ejemplar Base
            </div>
            <PedigreeNodeCard
              roleLabel={`Ejemplar · ${ave.sexo}`}
              bird={ave}
              rawId={ave.id}
              onOpenFicha={null}
              canEdit={false}
              isEditing={false}
              border={border}
              cardBg={bg}
              bg={cardBg}
              text={text}
              muted={muted}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase" }}>
              Progenitores
            </div>
            {showPaternal && (
              <PedigreeNodeCard
                roleLabel="Padre"
                bird={padre}
                rawId={draft.padreId}
                onOpenFicha={onSelectFicha}
                onSelectSlot={() => {
                  setSelectedSlot("padreId");
                  setIsEditing(true);
                }}
                onClearSlot={() => {
                  const next = { ...draft, padreId: "" };
                  setDraft(next);
                  onSaveLineage(ave.id, next);
                }}
                isSelected={isEditing && selectedSlot === "padreId"}
                canEdit={canEdit}
                isEditing={isEditing}
                border={border}
                cardBg={bg}
                bg={cardBg}
                text={text}
                muted={muted}
              />
            )}
            {showMaternal && (
              <PedigreeNodeCard
                roleLabel="Madre"
                bird={madre}
                rawId={draft.madreId}
                onOpenFicha={onSelectFicha}
                onSelectSlot={() => {
                  setSelectedSlot("madreId");
                  setIsEditing(true);
                }}
                onClearSlot={() => {
                  const next = { ...draft, madreId: "" };
                  setDraft(next);
                  onSaveLineage(ave.id, next);
                }}
                isSelected={isEditing && selectedSlot === "madreId"}
                canEdit={canEdit}
                isEditing={isEditing}
                border={border}
                cardBg={bg}
                bg={cardBg}
                text={text}
                muted={muted}
              />
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase" }}>
              Abuelos
            </div>
            {showPaternal && (
              <>
                <PedigreeNodeCard
                  roleLabel="Abuelo Paterno"
                  bird={abueloPaterno}
                  rawId={rawAbueloPaterno}
                  onOpenFicha={onSelectFicha}
                  onSelectSlot={() => {
                    setSelectedSlot("abueloPaternoId");
                    setIsEditing(true);
                  }}
                  onClearSlot={() => {
                    const next = { ...draft, abueloPaternoId: "" };
                    setDraft(next);
                    onSaveLineage(ave.id, next);
                  }}
                  isSelected={isEditing && selectedSlot === "abueloPaternoId"}
                  canEdit={canEdit}
                  isEditing={isEditing}
                  border={border}
                  cardBg={bg}
                  bg={cardBg}
                  text={text}
                  muted={muted}
                />
                <PedigreeNodeCard
                  roleLabel="Abuela Paterna"
                  bird={abuelaPaterna}
                  rawId={rawAbuelaPaterna}
                  onOpenFicha={onSelectFicha}
                  onSelectSlot={() => {
                    setSelectedSlot("abuelaPaternaId");
                    setIsEditing(true);
                  }}
                  onClearSlot={() => {
                    const next = { ...draft, abuelaPaternaId: "" };
                    setDraft(next);
                    onSaveLineage(ave.id, next);
                  }}
                  isSelected={isEditing && selectedSlot === "abuelaPaternaId"}
                  canEdit={canEdit}
                  isEditing={isEditing}
                  border={border}
                  cardBg={bg}
                  bg={cardBg}
                  text={text}
                  muted={muted}
                />
              </>
            )}
            {showMaternal && (
              <>
                <PedigreeNodeCard
                  roleLabel="Abuelo Materno"
                  bird={abueloMaterno}
                  rawId={rawAbueloMaterno}
                  onOpenFicha={onSelectFicha}
                  onSelectSlot={() => {
                    setSelectedSlot("abueloMaternoId");
                    setIsEditing(true);
                  }}
                  onClearSlot={() => {
                    const next = { ...draft, abueloMaternoId: "" };
                    setDraft(next);
                    onSaveLineage(ave.id, next);
                  }}
                  isSelected={isEditing && selectedSlot === "abueloMaternoId"}
                  canEdit={canEdit}
                  isEditing={isEditing}
                  border={border}
                  cardBg={bg}
                  bg={cardBg}
                  text={text}
                  muted={muted}
                />
                <PedigreeNodeCard
                  roleLabel="Abuela Materna"
                  bird={abuelaMaterna}
                  rawId={rawAbuelaMaterna}
                  onOpenFicha={onSelectFicha}
                  onSelectSlot={() => {
                    setSelectedSlot("abuelaMaternaId");
                    setIsEditing(true);
                  }}
                  onClearSlot={() => {
                    const next = { ...draft, abuelaMaternaId: "" };
                    setDraft(next);
                    onSaveLineage(ave.id, next);
                  }}
                  isSelected={isEditing && selectedSlot === "abuelaMaternaId"}
                  canEdit={canEdit}
                  isEditing={isEditing}
                  border={border}
                  cardBg={bg}
                  bg={cardBg}
                  text={text}
                  muted={muted}
                />
              </>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
          {showPaternal && (
            <PedigreeNodeCard
              roleLabel="Padre"
              bird={padre}
              rawId={draft.padreId}
              onOpenFicha={onSelectFicha}
              canEdit={canEdit}
              isEditing={isEditing}
              border={border}
              cardBg={bg}
              bg={cardBg}
              text={text}
              muted={muted}
            />
          )}
          {showMaternal && (
            <PedigreeNodeCard
              roleLabel="Madre"
              bird={madre}
              rawId={draft.madreId}
              onOpenFicha={onSelectFicha}
              canEdit={canEdit}
              isEditing={isEditing}
              border={border}
              cardBg={bg}
              bg={cardBg}
              text={text}
              muted={muted}
            />
          )}
          {showPaternal && (
            <>
              <PedigreeNodeCard
                roleLabel="Abuelo Paterno"
                bird={abueloPaterno}
                rawId={rawAbueloPaterno}
                onOpenFicha={onSelectFicha}
                canEdit={canEdit}
                isEditing={isEditing}
                border={border}
                cardBg={bg}
                bg={cardBg}
                text={text}
                muted={muted}
              />
              <PedigreeNodeCard
                roleLabel="Abuela Paterna"
                bird={abuelaPaterna}
                rawId={rawAbuelaPaterna}
                onOpenFicha={onSelectFicha}
                canEdit={canEdit}
                isEditing={isEditing}
                border={border}
                cardBg={bg}
                bg={cardBg}
                text={text}
                muted={muted}
              />
            </>
          )}
          {showMaternal && (
            <>
              <PedigreeNodeCard
                roleLabel="Abuelo Materno"
                bird={abueloMaterno}
                rawId={rawAbueloMaterno}
                onOpenFicha={onSelectFicha}
                canEdit={canEdit}
                isEditing={isEditing}
                border={border}
                cardBg={bg}
                bg={cardBg}
                text={text}
                muted={muted}
              />
              <PedigreeNodeCard
                roleLabel="Abuela Materna"
                bird={abuelaMaterna}
                rawId={rawAbuelaMaterna}
                onOpenFicha={onSelectFicha}
                canEdit={canEdit}
                isEditing={isEditing}
                border={border}
                cardBg={bg}
                bg={cardBg}
                text={text}
                muted={muted}
              />
            </>
          )}
        </div>
      )}

      <div style={{ paddingTop: 10, borderTop: `1px solid ${border}`, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <strong style={{ fontSize: 13.5 }}>Descendencia Vinculada ({linkedChildren.length})</strong>
          {canEdit && onToggleChildLink && (
            <input
              value={childQuery}
              onChange={(e) => setChildQuery(e.target.value)}
              placeholder="Buscar ave para vincular como hijo/a..."
              style={{
                minHeight: 38,
                minWidth: 210,
                padding: "7px 11px",
                borderRadius: 9,
                border: `1px solid ${border}`,
                background: bg,
                color: text,
                fontSize: 12.5,
              }}
            />
          )}
        </div>

        {linkedChildren.length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {linkedChildren.map((child) => (
              <div
                key={child.id}
                style={{
                  minHeight: 40,
                  padding: "6px 12px",
                  borderRadius: 10,
                  background: bg,
                  border: `1px solid ${border}`,
                  borderBottom: isFemaleAve(child) ? FEMALE_BOTTOM_BORDER : undefined,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12.5,
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectFicha(child.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: text,
                    fontWeight: 700,
                    cursor: "pointer",
                    padding: 0,
                    fontSize: 12.5,
                  }}
                >
                  #{child.placa} · {child.nombre}
                </button>
                {canEdit && onToggleChildLink && (
                  <button
                    type="button"
                    onClick={() => onToggleChildLink(child.id, true)}
                    style={{
                      minHeight: 30,
                      padding: "3px 8px",
                      borderRadius: 7,
                      border: `1px solid ${border}`,
                      background: cardBg,
                      color: muted,
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Quitar
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: 12.5, color: muted }}>Sin descendencia vinculada en el registro actual.</div>
        )}

        {canEdit && onToggleChildLink && childQuery.trim() && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {candidateChildren.slice(0, 6).map((cand) => (
              <button
                key={cand.id}
                type="button"
                onClick={() => {
                  onToggleChildLink(cand.id, false);
                  setChildQuery("");
                }}
                style={{
                  minHeight: 38,
                  padding: "6px 12px",
                  borderRadius: 9,
                  border: "1px solid #2563eb",
                  background: bg,
                  color: "#2563eb",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                + Vincular #{cand.placa} · {cand.nombre}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrabaPro() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const normalizedAves = (Array.isArray(parsed.aves) && parsed.aves.length ? parsed.aves : INITIAL_AVES).map(
          (a) => {
            const cleanPlaca = a.placa ? String(a.placa).trim() : "";
            const fallbackPhoto =
              DEFAULT_AVE_PHOTOS[String(a.id || "").trim()] ||
              DEFAULT_AVE_PHOTOS[cleanPlaca] ||
              (cleanPlaca ? `/aves/${cleanPlaca}.png` : "");
            return {
              ...a,
              fotoUrl:
                typeof a.fotoUrl === "string" && a.fotoUrl.trim().length > 0
                  ? a.fotoUrl.trim()
                  : fallbackPhoto,
              salud: normalizeSalud(a.salud),
            };
          }
        );
        return { ...INITIAL_STATE, ...parsed, aves: normalizedAves };
      }
    } catch {
      // ignore storage error
    }
    return {
      ...INITIAL_STATE,
      aves: INITIAL_AVES.map((a) => ({ ...a, salud: normalizeSalud(a.salud) })),
    };
  });

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(max-width: 680px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 680px)");
    const update = () => setIsMobile(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  const [logoError, setLogoError] = useState(false);
  const [showAdvancedUx, setShowAdvancedUx] = useState(false);
  const [showMoreInventoryFilters, setShowMoreInventoryFilters] = useState(false);
  const [showMontosDashboard, setShowMontosDashboard] = useState(true);
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [identityDraft, setIdentityDraft] = useState({
    trabaNombre: state.trabaNombre,
    usuarioNombre: state.usuarioNombre,
  });

  const [isEditingAve, setIsEditingAve] = useState(false);
  const [isEditingLineage, setIsEditingLineage] = useState(false);
  const [bulkGalpon, setBulkGalpon] = useState("Galpón A");
  const [bulkEstado, setBulkEstado] = useState("");

  const [saludForm, setSaludForm] = useState(() => ({
    categoria: "vacunas",
    fecha: new Date().toISOString().slice(0, 10),
    detalle: "",
  }));

  const [cuidoForm, setCuidoForm] = useState({
    lb: 4,
    oz: 2,
    dec: 0,
    notaPeso: "",
    chatMsg: "",
  });

  const [newAveForm, setNewAveForm] = useState({
    placa: "",
    nombre: "",
    sexo: "Gallo",
    plumaje: "Giro",
    marcaje: 0,
    castador: "PROPIO",
    estado: "Entrenamiento",
    galpon: "Galpón A",
    anio: "2026",
    fotoUrl: "",
    padreId: "",
    madreId: "",
  });

  const [newPeleaForm, setNewPeleaForm] = useState({
    resultado: "Ganó",
    oponente: "",
    coliseo: "Coliseo Gallístico del Norte",
    torneo: "Torneo Local",
    tiempo: "5m 00s",
    apuesta: "",
  });

  const [crucePadreId, setCrucePadreId] = useState(() => {
    const m = state.aves.find((a) => a.sexo === "Gallo" || a.sexo === "Pollo");
    return m ? m.id : "";
  });
  const [cruceMadreId, setCruceMadreId] = useState(() => {
    const h = state.aves.find((a) => isFemaleAve(a));
    return h ? h.id : "";
  });

  const searchInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage error
    }
  }, [state]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isDark = state.theme === "dark";
  const pageBg = isDark ? "#0b1120" : "#f8fafc";
  const cardBg = isDark ? "#111827" : "#ffffff";
  const surfaceBg = isDark ? "#1e293b" : "#f1f5f9";
  const border = isDark ? "#263349" : "#e2e8f0";
  const text = isDark ? "#f8fafc" : "#0f172a";
  const muted = isDark ? "#94a3b8" : "#475569";

  const canEdit = state.activeRole === "ADMIN" || state.activeRole === "ENCARGADO";
  const canEditPlaca = state.activeRole === "ADMIN";

  const avesMap = useMemo(() => {
    const map = new Map();
    state.aves.forEach((a) => map.set(String(a.id), a));
    return map;
  }, [state.aves]);

  const activeAve = useMemo(
    () => state.aves.find((a) => a.id === state.activeAveId) || state.aves[0] || null,
    [state.aves, state.activeAveId]
  );

  const activeSalud = useMemo(
    () => (activeAve ? normalizeSalud(activeAve.salud) : createEmptySalud()),
    [activeAve]
  );

  const [editAveForm, setEditAveForm] = useState(() => ({
    placa: activeAve?.placa || "",
    nombre: activeAve?.nombre || "",
    sexo: activeAve?.sexo || "Gallo",
    plumaje: activeAve?.plumaje || "Giro",
    marcaje: activeAve?.marcaje ?? 0,
    castador: activeAve?.castador || "PROPIO",
    estado: activeAve?.estado || "Entrenamiento",
    galpon: activeAve?.galpon || "Galpón A",
    fotoUrl: activeAve ? getBirdImageSrc(activeAve) : "",
  }));

  useEffect(() => {
    if (!activeAve) return;
    setEditAveForm({
      placa: activeAve.placa || "",
      nombre: activeAve.nombre || "",
      sexo: activeAve.sexo || "Gallo",
      plumaje: activeAve.plumaje || "Giro",
      marcaje: activeAve.marcaje ?? 0,
      castador: activeAve.castador || "PROPIO",
      estado: activeAve.estado || "Entrenamiento",
      galpon: activeAve.galpon || "Galpón A",
      fotoUrl: getBirdImageSrc(activeAve),
    });
    const last = activeAve.pesos?.[activeAve.pesos.length - 1];
    setCuidoForm((prev) => ({
      ...prev,
      lb: last ? Number(last.lb || 4) : 4,
      oz: last ? Number(last.oz || 0) : 0,
      dec: last ? Number(last.dec || 0) : 0,
    }));
    setSaludForm({
      categoria: "vacunas",
      fecha: new Date().toISOString().slice(0, 10),
      detalle: "",
    });
    setIsEditingAve(false);
    setIsEditingLineage(false);
  }, [activeAve]);

  const handleSaveSaludRegistro = (e) => {
    e.preventDefault();
    if (!canEdit || !activeAve) return;
    const catKey = saludForm.categoria || "vacunas";
    const fechaVal = (saludForm.fecha || "").trim() || new Date().toISOString().slice(0, 10);
    const detalleVal = (saludForm.detalle || "").trim();

    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => {
        if (a.id !== activeAve.id) return a;
        const prevSalud = normalizeSalud(a.salud);
        const prevCat = prevSalud[catKey] || { aplicado: false, fecha: "", detalle: "" };
        return {
          ...a,
          salud: {
            ...prevSalud,
            [catKey]: {
              aplicado: true,
              fecha: fechaVal,
              detalle: detalleVal || prevCat.detalle || "",
            },
          },
        };
      }),
    }));
    setSaludForm((prev) => ({ ...prev, detalle: "" }));
  };

  const handleToggleSaludCategoria = (catKey) => {
    if (!canEdit || !activeAve) return;
    const today = new Date().toISOString().slice(0, 10);
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => {
        if (a.id !== activeAve.id) return a;
        const prevSalud = normalizeSalud(a.salud);
        const currentItem = prevSalud[catKey] || { aplicado: false, fecha: "", detalle: "" };
        const nextAplicado = !currentItem.aplicado;
        return {
          ...a,
          salud: {
            ...prevSalud,
            [catKey]: {
              ...currentItem,
              aplicado: nextAplicado,
              fecha: nextAplicado ? currentItem.fecha || today : "",
            },
          },
        };
      }),
    }));
  };

  const hasActiveSearchOrFilters =
    Boolean(state.search.trim()) ||
    state.sexoFilter !== "TODOS" ||
    state.estadoFilter !== "TODOS" ||
    state.galponFilter !== "TODOS" ||
    state.marcajeFilter !== "TODOS" ||
    state.yearFilter !== "TODOS" ||
    state.castadorFilter !== "TODOS" ||
    state.alertaPesoOnly;

  const activeSecondaryFiltersCount = [
    state.marcajeFilter !== "TODOS",
    state.yearFilter !== "TODOS",
    state.castadorFilter !== "TODOS",
  ].filter(Boolean).length;

  const clearAllSearchFilters = () => {
    setState((s) => ({
      ...s,
      search: "",
      sexoFilter: "TODOS",
      estadoFilter: "TODOS",
      galponFilter: "TODOS",
      marcajeFilter: "TODOS",
      yearFilter: "TODOS",
      castadorFilter: "TODOS",
      alertaPesoOnly: false,
    }));
  };

  const filteredAves = useMemo(() => {
    const q = state.search.trim().toLowerCase();
    const list = state.aves.filter((ave) => {
      if (state.sexoFilter !== "TODOS" && ave.sexo !== state.sexoFilter) return false;
      if (
        state.estadoFilter !== "TODOS" &&
        getEstadoMeta(ave.estado).value !== getEstadoMeta(state.estadoFilter).value
      ) {
        return false;
      }
      if (state.galponFilter !== "TODOS" && ave.galpon !== state.galponFilter) return false;
      if (state.marcajeFilter !== "TODOS" && String(ave.marcaje) !== String(state.marcajeFilter)) return false;
      if (state.yearFilter !== "TODOS" && String(ave.anio || "") !== String(state.yearFilter)) return false;
      if (state.castadorFilter !== "TODOS" && ave.castador !== state.castadorFilter) return false;

      if (state.alertaPesoOnly) {
        const diff = getPesoDiffOz(ave.pesos);
        if (diff === null || Math.abs(diff) < 1) return false;
      }

      if (!q) return true;

      const peleaText = (ave.peleas || [])
        .map((p) => `${p.resultado || ""} ${p.oponente || ""} ${p.coliseo || ""} ${p.torneo || ""}`)
        .join(" ")
        .toLowerCase();

      const padreName = ave.padreId ? avesMap.get(String(ave.padreId))?.nombre || "" : "";
      const madreName = ave.madreId ? avesMap.get(String(ave.madreId))?.nombre || "" : "";

      if (state.searchScope === "PLACA_NOMBRE") {
        return String(ave.placa || "").toLowerCase().includes(q) || String(ave.nombre || "").toLowerCase().includes(q);
      }
      if (state.searchScope === "PLUMAJE_MARCA") {
        return (
          String(ave.plumaje || "").toLowerCase().includes(q) ||
          String(ave.marcaje || "").toLowerCase().includes(q)
        );
      }
      if (state.searchScope === "GALPON_CASTADOR") {
        return (
          String(ave.galpon || "").toLowerCase().includes(q) ||
          String(ave.castador || "").toLowerCase().includes(q) ||
          String(ave.estado || "").toLowerCase().includes(q)
        );
      }
      if (state.searchScope === "LINAJE_PELEA") {
        return (
          padreName.toLowerCase().includes(q) ||
          madreName.toLowerCase().includes(q) ||
          peleaText.includes(q)
        );
      }

      return (
        String(ave.placa || "").toLowerCase().includes(q) ||
        String(ave.nombre || "").toLowerCase().includes(q) ||
        String(ave.plumaje || "").toLowerCase().includes(q) ||
        String(ave.galpon || "").toLowerCase().includes(q) ||
        String(ave.castador || "").toLowerCase().includes(q) ||
        String(ave.estado || "").toLowerCase().includes(q) ||
        padreName.toLowerCase().includes(q) ||
        madreName.toLowerCase().includes(q) ||
        peleaText.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (state.sortBy === "NOMBRE") return String(a.nombre || "").localeCompare(String(b.nombre || ""));
      if (state.sortBy === "VICTORIAS") return getRecordSummary(b.peleas).v - getRecordSummary(a.peleas).v;
      if (state.sortBy === "PESO") {
        const pa = pesoToTotalOz(a.pesos?.[a.pesos.length - 1]) || 0;
        const pb = pesoToTotalOz(b.pesos?.[b.pesos.length - 1]) || 0;
        return pb - pa;
      }
      if (state.sortBy === "ANIO") return Number(b.anio || 0) - Number(a.anio || 0);
      return Number(a.placa || 0) - Number(b.placa || 0);
    });
  }, [
    state.aves,
    state.search,
    state.searchScope,
    state.sortBy,
    state.sexoFilter,
    state.estadoFilter,
    state.galponFilter,
    state.marcajeFilter,
    state.yearFilter,
    state.castadorFilter,
    state.alertaPesoOnly,
    avesMap,
  ]);

  const dashboardReport = useMemo(() => {
    const totalAves = state.aves.length;
    const machosCount = state.aves.filter((a) => a.sexo === "Gallo" || a.sexo === "Pollo").length;
    const hembrasCount = state.aves.filter((a) => isFemaleAve(a)).length;
    const enEntrenamientoCount = state.aves.filter((a) => getEstadoMeta(a.estado).value === "Entrenamiento").length;
    const criasCount = state.aves.filter((a) => getEstadoMeta(a.estado).value === "Cría").length;

    let v = 0;
    let d = 0;
    let t = 0;
    let n = 0;
    let totalMontos = 0;

    state.aves.forEach((a) => {
      const r = getRecordSummary(a.peleas);
      v += r.v;
      d += r.d;
      t += r.t;
      n += r.n;
      (a.peleas || []).forEach((p) => {
        totalMontos += parseMontoNumber(p.apuesta);
      });
    });

    const totalOficial = v + d + t;
    const promedio = totalOficial > 0 ? ((v + 0.5 * t) / totalOficial).toFixed(3) : ".000";

    const porEstado = ESTADOS_AVE.map((st) => {
      const count = state.aves.filter((a) => getEstadoMeta(a.estado).value === st.value).length;
      const pct = totalAves > 0 ? Math.round((count / totalAves) * 100) : 0;
      return { estado: st.value, label: st.label, color: st.color, count, pct };
    });

    const galpones = ["Galpón A", "Galpón B", "Galpón C", "Galpón D"];
    const porGalpon = galpones.map((g) => {
      const count = state.aves.filter((a) => a.galpon === g).length;
      const pct = totalAves > 0 ? Math.round((count / totalAves) * 100) : 0;
      return { galpon: g, count, pct };
    });

    const alertasPeso = [];
    state.aves.forEach((ave) => {
      const diff = getPesoDiffOz(ave.pesos);
      if (diff !== null && Math.abs(diff) >= 1) {
        alertasPeso.push({
          ave,
          diffOz: diff,
          ultimoPeso: formatPeso(ave.pesos?.[ave.pesos.length - 1]),
        });
      }
    });

    const topGallos = state.aves
      .filter((a) => a.sexo === "Gallo" || a.sexo === "Pollo")
      .map((ave) => ({
        ave,
        rec: getRecordSummary(ave.peleas),
        ultimoPeso: ave.pesos?.[ave.pesos.length - 1],
      }))
      .sort((a, b) => b.rec.v - a.rec.v || Number(b.rec.promedio) - Number(a.rec.promedio))
      .slice(0, 6);

    return {
      totalAves,
      machosCount,
      hembrasCount,
      enEntrenamientoCount,
      criasCount,
      v,
      d,
      t,
      n,
      promedio,
      totalMontos,
      porEstado,
      porGalpon,
      alertasPeso,
      topGallos,
    };
  }, [state.aves]);

  const activeRecord = useMemo(
    () => (activeAve ? getRecordSummary(activeAve.peleas) : { v: 0, d: 0, t: 0, n: 0, textoCorto: "0-0-0", promedio: ".000" }),
    [activeAve]
  );

  const pesoDiffActive = useMemo(() => (activeAve ? getPesoDiffOz(activeAve.pesos) : null), [activeAve]);
  const pesoAlerta1Oz = pesoDiffActive !== null && Math.abs(pesoDiffActive) >= 1 ? pesoDiffActive.toFixed(1) : null;

  const padre = activeAve?.padreId ? avesMap.get(String(activeAve.padreId)) : null;
  const madre = activeAve?.madreId ? avesMap.get(String(activeAve.madreId)) : null;

  const consanguinidad = useMemo(() => {
    if (!activeAve) return { pct: 0 };
    return { pct: estimateInbreedingPct(activeAve, avesMap) };
  }, [activeAve, avesMap]);

  const machosDisponibles = useMemo(
    () => state.aves.filter((a) => a.sexo === "Gallo" || a.sexo === "Pollo"),
    [state.aves]
  );
  const hembrasDisponibles = useMemo(
    () => state.aves.filter((a) => isFemaleAve(a)),
    [state.aves]
  );

  const crucePadre = useMemo(
    () => state.aves.find((a) => a.id === crucePadreId) || null,
    [state.aves, crucePadreId]
  );
  const cruceMadre = useMemo(
    () => state.aves.find((a) => a.id === cruceMadreId) || null,
    [state.aves, cruceMadreId]
  );

  const cruceConsanguinidad = useMemo(() => {
    if (!crucePadre || !cruceMadre) return 0;
    return estimateInbreedingPct(
      { id: "preview-cruce", padreId: crucePadre.id, madreId: cruceMadre.id },
      avesMap
    );
  }, [crucePadre, cruceMadre, avesMap]);

  const cruceHijos = useMemo(() => {
    if (!crucePadre || !cruceMadre) return [];
    return state.aves.filter(
      (a) => String(a.padreId) === String(crucePadre.id) && String(a.madreId) === String(cruceMadre.id)
    );
  }, [state.aves, crucePadre, cruceMadre]);

  const handleSaveIdentity = (e) => {
    e.preventDefault();
    setState((s) => ({
      ...s,
      trabaNombre: identityDraft.trabaNombre.trim() || s.trabaNombre,
      usuarioNombre: identityDraft.usuarioNombre.trim() || s.usuarioNombre,
    }));
    setEditingIdentity(false);
  };

  const handleEditPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditAveForm((p) => ({ ...p, fotoUrl: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetDefaultPngPhoto = () => {
    if (!canEdit || !activeAve) return;
    const targetAve = { ...activeAve, placa: editAveForm.placa || activeAve.placa };
    const defaultPng = getDefaultPngForAve(targetAve) || makeBirdSvgDataUrl(editAveForm.plumaje, editAveForm.sexo);
    setEditAveForm((p) => ({ ...p, fotoUrl: defaultPng }));
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        a.id !== activeAve.id
          ? a
          : {
              ...a,
              fotoUrl: defaultPng,
              foto: defaultPng,
            }
      ),
    }));
  };

  const handleSaveAveEdit = (e) => {
    e.preventDefault();
    if (!canEdit || !activeAve) return;
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        a.id !== activeAve.id
          ? a
          : {
              ...a,
              placa: canEditPlaca ? String(editAveForm.placa || a.placa).trim() : a.placa,
              nombre: String(editAveForm.nombre || a.nombre).trim(),
              sexo: editAveForm.sexo,
              plumaje: editAveForm.plumaje,
              marcaje: Number(editAveForm.marcaje || 0),
              castador: String(editAveForm.castador || a.castador).trim(),
              estado: editAveForm.estado,
              galpon: editAveForm.galpon,
              fotoUrl: editAveForm.fotoUrl,
              foto: editAveForm.fotoUrl,
            }
      ),
    }));
    setIsEditingAve(false);
  };

  const handleSaveLineageForAve = (aveId, nextDraft) => {
    if (!canEdit) return;
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        a.id !== aveId
          ? a
          : {
              ...a,
              padreId: nextDraft.padreId || "",
              madreId: nextDraft.madreId || "",
              abueloPaternoId: nextDraft.abueloPaternoId || "",
              abuelaPaternaId: nextDraft.abuelaPaternaId || "",
              abueloMaternoId: nextDraft.abueloMaternoId || "",
              abuelaMaternaId: nextDraft.abuelaMaternaId || "",
            }
      ),
    }));
  };

  const handleToggleChildLink = (childId, unlink = false) => {
    if (!canEdit || !activeAve) return;
    const isParentMale = activeAve.sexo === "Gallo" || activeAve.sexo === "Pollo";
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => {
        if (a.id !== childId) return a;
        if (unlink) {
          return {
            ...a,
            padreId: String(a.padreId) === String(activeAve.id) ? "" : a.padreId,
            madreId: String(a.madreId) === String(activeAve.id) ? "" : a.madreId,
          };
        }
        return {
          ...a,
          padreId: isParentMale ? activeAve.id : a.padreId,
          madreId: !isParentMale ? activeAve.id : a.madreId,
        };
      }),
    }));
  };

  const handleSavePeso = (e) => {
    e.preventDefault();
    if (!canEdit || !activeAve) return;
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      fecha: today,
      lb: Number(cuidoForm.lb || 0),
      oz: Number(cuidoForm.oz || 0),
      dec: Number(cuidoForm.dec || 0),
      nota: cuidoForm.notaPeso.trim(),
    };
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        a.id !== activeAve.id
          ? a
          : {
              ...a,
              pesos: [...(a.pesos || []), entry],
            }
      ),
    }));
    setCuidoForm((prev) => ({ ...prev, notaPeso: "" }));
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!activeAve) return;
    const msg = cuidoForm.chatMsg.trim();
    if (!msg) return;
    const now = new Date();
    const hora = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        a.id !== activeAve.id
          ? a
          : {
              ...a,
              chat: [...(a.chat || []), { autor: s.usuarioNombre || "Usuario", hora, texto: msg }],
            }
      ),
    }));
    setCuidoForm((prev) => ({ ...prev, chatMsg: "" }));
  };

  const handleBulkMove = () => {
    if (!canEdit || state.selectedIds.length === 0) return;
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        s.selectedIds.includes(a.id)
          ? {
              ...a,
              galpon: bulkGalpon,
              estado: bulkEstado || a.estado,
            }
          : a
      ),
      selectedIds: [],
    }));
  };

  const handleCreateAve = (e) => {
    e.preventDefault();
    if (!canEdit) return;
    const cleanPlaca = String(newAveForm.placa || "").trim();
    if (!cleanPlaca) return;
    const resolvedPhoto =
      (newAveForm.fotoUrl || "").trim() ||
      DEFAULT_AVE_PHOTOS[cleanPlaca] ||
      `/aves/${cleanPlaca}.png`;
    const created = {
      id: `ave-${Date.now()}`,
      placa: cleanPlaca,
      nombre: String(newAveForm.nombre || `Ejemplar ${cleanPlaca}`).trim(),
      sexo: newAveForm.sexo,
      plumaje: newAveForm.plumaje,
      marcaje: Number(newAveForm.marcaje || 0),
      castador: String(newAveForm.castador || "PROPIO").trim(),
      estado: newAveForm.estado,
      galpon: newAveForm.galpon,
      anio: String(newAveForm.anio || "2026").trim(),
      fotoUrl: resolvedPhoto,
      foto: resolvedPhoto,
      padreId: newAveForm.padreId || "",
      madreId: newAveForm.madreId || "",
      abueloPaternoId: "",
      abuelaPaternaId: "",
      abueloMaternoId: "",
      abuelaMaternaId: "",
      salud: createEmptySalud(),
      pesos: [{ fecha: new Date().toISOString().slice(0, 10), lb: 4, oz: 0, dec: 0, nota: "Registro inicial" }],
      peleas: [],
      chat: [],
    };
    setState((s) => ({
      ...s,
      aves: [created, ...s.aves],
      activeAveId: created.id,
      showNewAveModal: false,
      tab: "ficha",
    }));
    setNewAveForm({
      placa: "",
      nombre: "",
      sexo: "Gallo",
      plumaje: "Giro",
      marcaje: 0,
      castador: "PROPIO",
      estado: "Entrenamiento",
      galpon: "Galpón A",
      anio: "2026",
      fotoUrl: "",
      padreId: "",
      madreId: "",
    });
  };

  const handleCreatePelea = (e) => {
    e.preventDefault();
    if (!canEdit || !activeAve) return;
    const nueva = {
      id: `p-${Date.now()}`,
      fecha: new Date().toISOString().slice(0, 10),
      resultado: newPeleaForm.resultado,
      oponente: String(newPeleaForm.oponente || "Rival").trim(),
      coliseo: String(newPeleaForm.coliseo || "Coliseo").trim(),
      torneo: String(newPeleaForm.torneo || "Torneo").trim(),
      tiempo: String(newPeleaForm.tiempo || "0m 00s").trim(),
      apuesta: String(newPeleaForm.apuesta || "").trim(),
    };
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        a.id !== activeAve.id
          ? a
          : {
              ...a,
              peleas: [nueva, ...(a.peleas || [])],
            }
      ),
      showPeleaModal: false,
    }));
    setNewPeleaForm({
      resultado: "Ganó",
      oponente: "",
      coliseo: "Coliseo Gallístico del Norte",
      torneo: "Torneo Local",
      tiempo: "5m 00s",
      apuesta: "",
    });
  };

  function renderBuscadorUX(inInicio = false) {
    const isQueryActive = Boolean(state.search.trim()) || hasActiveSearchOrFilters;
    const scopeLabels = {
      TODOS: "Todo",
      PLACA_NOMBRE: "Placa / Nombre",
      PLUMAJE_MARCA: "Plumaje / Marca",
      GALPON_CASTADOR: "Galpón / Castador",
      LINAJE_PELEA: "Padre / Madre / Pelea",
    };

    return (
      <section
        aria-label="Buscador de ejemplares"
        style={{
          background: isDark
            ? "linear-gradient(180deg, rgba(21,30,50,0.97) 0%, rgba(17,24,39,0.97) 100%)"
            : "#ffffff",
          border: isQueryActive
            ? "1.5px solid rgba(59, 130, 246, 0.58)"
            : `1px solid ${border}`,
          borderRadius: 16,
          padding: 16,
          marginBottom: inInicio ? 0 : 4,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          boxShadow: isDark ? "0 10px 26px rgba(0,0,0,0.28)" : "0 6px 18px rgba(15,23,42,0.05)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 800, fontSize: 15 }}>Buscar ejemplar</span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                padding: "3px 10px",
                borderRadius: 999,
                background: isDark ? "rgba(59, 130, 246, 0.18)" : "#eff6ff",
                color: isDark ? "#93c5fd" : "#1d4ed8",
              }}
            >
              {filteredAves.length} de {state.aves.length}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setShowAdvancedUx((v) => !v)}
              style={{
                minHeight: 36,
                padding: "6px 12px",
                borderRadius: 9,
                border: `1px solid ${showAdvancedUx ? "#3b82f6" : border}`,
                background: showAdvancedUx ? (isDark ? "rgba(59,130,246,0.18)" : "#eff6ff") : surfaceBg,
                color: showAdvancedUx ? "#3b82f6" : muted,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {showAdvancedUx ? "Ocultar opciones" : `Opciones (${scopeLabels[state.searchScope]})`}
            </button>

            {hasActiveSearchOrFilters && (
              <button
                type="button"
                onClick={clearAllSearchFilters}
                style={{
                  minHeight: 36,
                  padding: "6px 12px",
                  borderRadius: 9,
                  border: "1px solid rgba(239, 68, 68, 0.45)",
                  background: isDark ? "rgba(239, 68, 68, 0.15)" : "#fef2f2",
                  color: "#dc2626",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Limpiar todo
              </button>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 220, display: "flex", alignItems: "center" }}>
            <input
              ref={searchInputRef}
              value={state.search}
              onChange={(e) => setState((s) => ({ ...s, search: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Escape" && state.search) {
                  setState((s) => ({ ...s, search: "" }));
                }
                if (e.key === "Enter" && filteredAves.length === 1) {
                  setState((s) => ({ ...s, activeAveId: filteredAves[0].id, tab: "ficha" }));
                }
              }}
              placeholder='Placa (#641), nombre, plumaje o rival... (atajo "/")'
              style={{
                width: "100%",
                minHeight: 44,
                padding: state.search ? "10px 42px 10px 14px" : "10px 14px",
                borderRadius: 12,
                border: `1.5px solid ${state.search ? "#3b82f6" : border}`,
                background: surfaceBg,
                color: text,
                fontSize: 14,
                outline: "none",
              }}
            />
            {state.search && (
              <button
                type="button"
                aria-label="Borrar texto de búsqueda"
                onClick={() => setState((s) => ({ ...s, search: "" }))}
                style={{
                  position: "absolute",
                  right: 8,
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  border: "none",
                  background: isDark ? "#233047" : "#e2e8f0",
                  color: text,
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ×
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, keypadOpen: !s.keypadOpen }))}
            style={{
              minHeight: 44,
              padding: "10px 15px",
              borderRadius: 12,
              border: state.keypadOpen ? "1.5px solid #3b82f6" : `1px solid ${border}`,
              background: state.keypadOpen ? (isDark ? "rgba(59,130,246,0.2)" : "#eff6ff") : surfaceBg,
              color: state.keypadOpen ? "#3b82f6" : text,
              fontWeight: 800,
              fontSize: 12.5,
              cursor: "pointer",
            }}
          >
            123 Placa
          </button>

          {inInicio && isQueryActive && (
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, tab: "inventario" }))}
              style={{
                minHeight: 44,
                padding: "10px 16px",
                borderRadius: 12,
                border: "none",
                background: "#2563eb",
                color: "#fff",
                fontWeight: 800,
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              Ver lista ({filteredAves.length})
            </button>
          )}
        </div>

        {showAdvancedUx && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
              gap: 10,
              padding: 12,
              borderRadius: 12,
              background: surfaceBg,
              border: `1px solid ${border}`,
            }}
          >
            <label style={{ fontSize: 11.5, fontWeight: 700, color: muted }}>
              CAMPO DE BÚSQUEDA
              <select
                value={state.searchScope}
                onChange={(e) => setState((s) => ({ ...s, searchScope: e.target.value }))}
                style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 9, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12.5 }}
              >
                <option value="TODOS">Todo el registro</option>
                <option value="PLACA_NOMBRE">Placa / Nombre</option>
                <option value="PLUMAJE_MARCA">Plumaje / Marca / Cresta</option>
                <option value="GALPON_CASTADOR">Galpón / Castador / Estado</option>
                <option value="LINAJE_PELEA">Padre / Madre / Pelea</option>
              </select>
            </label>

            <label style={{ fontSize: 11.5, fontWeight: 700, color: muted }}>
              ORDENAR POR
              <select
                value={state.sortBy}
                onChange={(e) => setState((s) => ({ ...s, sortBy: e.target.value }))}
                style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 9, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12.5 }}
              >
                <option value="PLACA">Número de placa</option>
                <option value="NOMBRE">Nombre (A–Z)</option>
                <option value="VICTORIAS">Más victorias</option>
                <option value="PESO">Mayor peso</option>
                <option value="ANIO">Año más reciente</option>
              </select>
            </label>
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {[
            {
              label: "Entrenamiento",
              color: "#2563eb",
              active: getEstadoMeta(state.estadoFilter).value === "Entrenamiento" && state.estadoFilter !== "TODOS",
              onClick: () =>
                setState((s) => ({
                  ...s,
                  estadoFilter:
                    getEstadoMeta(s.estadoFilter).value === "Entrenamiento" && s.estadoFilter !== "TODOS"
                      ? "TODOS"
                      : "Entrenamiento",
                })),
            },
            {
              label: "Ganaron",
              active: state.search.trim().toLowerCase() === "ganó",
              onClick: () =>
                setState((s) => ({
                  ...s,
                  search: s.search.trim().toLowerCase() === "ganó" ? "" : "Ganó",
                })),
            },
            {
              label: "Alerta peso",
              active: state.alertaPesoOnly,
              onClick: () => setState((s) => ({ ...s, alertaPesoOnly: !s.alertaPesoOnly })),
            },
            {
              label: "Gallos",
              active: state.sexoFilter === "Gallo",
              onClick: () =>
                setState((s) => ({
                  ...s,
                  sexoFilter: s.sexoFilter === "Gallo" ? "TODOS" : "Gallo",
                })),
            },
            {
              label: "Gallinas",
              active: state.sexoFilter === "Gallina",
              onClick: () =>
                setState((s) => ({
                  ...s,
                  sexoFilter: s.sexoFilter === "Gallina" ? "TODOS" : "Gallina",
                })),
            },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onClick}
              style={{
                minHeight: 36,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 12px",
                borderRadius: 999,
                border: chip.active ? "1px solid #3b82f6" : `1px solid ${border}`,
                background: chip.active ? (isDark ? "rgba(59,130,246,0.22)" : "#dbeafe") : surfaceBg,
                color: chip.active ? (isDark ? "#93c5fd" : "#1d4ed8") : muted,
                fontSize: 12,
                fontWeight: chip.active ? 800 : 600,
                cursor: "pointer",
              }}
            >
              {chip.color && (
                <span
                  aria-hidden="true"
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    backgroundColor: chip.color,
                  }}
                />
              )}
              <span>{chip.label}</span>
            </button>
          ))}

          {!isQueryActive && (
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginLeft: 4 }}>
              <span style={{ fontSize: 11.5, color: muted }}>Rápidos:</span>
              {state.aves.slice(0, 3).map((ave) => (
                <button
                  key={ave.id}
                  type="button"
                  onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                  style={{
                    minHeight: 34,
                    padding: "5px 11px",
                    borderRadius: 999,
                    border: `1px solid ${border}`,
                    background: "transparent",
                    color: text,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  #{ave.placa} {ave.nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        {state.keypadOpen && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, background: surfaceBg, padding: 12, borderRadius: 12, border: `1px solid ${border}` }}>
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Borrar", "0", "Listo"].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  if (k === "Borrar") setState((s) => ({ ...s, search: s.search.slice(0, -1) }));
                  else if (k === "Listo") setState((s) => ({ ...s, keypadOpen: false }));
                  else setState((s) => ({ ...s, search: s.search + k }));
                }}
                style={{ minHeight: 44, padding: "10px", borderRadius: 9, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 700, fontSize: 15, cursor: "pointer" }}
              >
                {k}
              </button>
            ))}
          </div>
        )}

        {inInicio && isQueryActive && (
          filteredAves.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))", gap: 10, paddingTop: 2 }}>
              {filteredAves.slice(0, 6).map((ave) => {
                const rec = getRecordSummary(ave.peleas);
                const estMeta = getEstadoMeta(ave.estado);
                return (
                  <div
                    key={ave.id}
                    onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: surfaceBg,
                      border: `1px solid ${border}`,
                      borderBottom: isFemaleAve(ave) ? FEMALE_BOTTOM_BORDER : undefined,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={getBirdImageSrc(ave)}
                      alt={ave.nombre}
                      onError={(e) => {
                        e.currentTarget.src = makeBirdSvgDataUrl(ave.plumaje, ave.sexo);
                      }}
                      style={{ width: 44, height: 44, borderRadius: 10, objectFit: "cover", border: `1px solid ${border}`, flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        #{ave.placa} · {ave.nombre}
                      </div>
                      <div style={{ fontSize: 11.5, color: muted, display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap", marginTop: 3 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: text, fontWeight: 700 }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: estMeta.color }} />
                          {estMeta.label}
                        </span>
                        <span>· {ave.galpon} · {rec.textoCorto}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: 12, borderRadius: 12, background: surfaceBg, border: `1px solid ${border}`, fontSize: 12.5, color: muted, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span>Sin ejemplares que coincidan con tu búsqueda actual.</span>
              <button
                type="button"
                onClick={clearAllSearchFilters}
                style={{ minHeight: 36, padding: "6px 12px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
              >
                Restablecer
              </button>
            </div>
          )
        )}
      </section>
    );
  }

  const activeDefaultPng = activeAve ? getDefaultPngForAve(activeAve) : "";
  const hasNonDefaultPhoto = Boolean(
    activeAve &&
      activeDefaultPng &&
      String(activeAve.fotoUrl || activeAve.foto || "").trim() !== activeDefaultPng
  );
  const isActiveFemale = isFemaleAve(activeAve);
  const saludCompletosCount = SALUD_CATEGORIAS.filter(
    ({ key }) => Boolean(activeSalud[key]?.aplicado)
  ).length;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: pageBg,
        color: text,
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        paddingBottom: 98,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: cardBg,
          borderBottom: `1px solid ${border}`,
          padding: "10px 16px",
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div
            onClick={() => setState((s) => ({ ...s, tab: "inicio" }))}
            style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
          >
            {!logoError ? (
              <img
                src={LOGO_SRC}
                alt="TrabaPro"
                onError={() => setLogoError(true)}
                style={{ width: 36, height: 36, borderRadius: 10, objectFit: "cover", border: `1px solid ${border}` }}
              />
            ) : (
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "#2563eb",
                  color: "#fff",
                  fontWeight: 900,
                  fontSize: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                TP
              </div>
            )}
            <div>
              <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.1 }}>TrabaPro</div>
              <div style={{ fontSize: 11.5, color: muted }}>{state.trabaNombre}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: muted }}>
              {state.usuarioNombre} ({state.activeRoleLabel})
            </span>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }))}
              style={{ minHeight: 38, padding: "7px 12px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, cursor: "pointer", fontSize: 12, fontWeight: 700 }}
            >
              {isDark ? "Claro" : "Oscuro"}
            </button>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, online: !s.online }))}
              style={{
                minHeight: 38,
                padding: "7px 12px",
                borderRadius: 999,
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 800,
                background: state.online ? "#16a34a" : "#d97706",
                color: "#ffffff",
              }}
            >
              {state.online ? "En línea" : "Offline"}
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "18px 16px 0", display: "flex", flexDirection: "column", gap: 16 }}>
        {state.tab === "inicio" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <section
              style={{
                background: isDark
                  ? "linear-gradient(135deg, #172238 0%, #101827 100%)"
                  : "linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)",
                border: `1px solid ${border}`,
                borderRadius: 18,
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                boxShadow: isDark ? "0 14px 32px rgba(0,0,0,0.36)" : "0 8px 24px rgba(15,23,42,0.06)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                  {!logoError ? (
                    <img
                      src={LOGO_SRC}
                      alt={state.trabaNombre}
                      onError={() => setLogoError(true)}
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 16,
                        objectFit: "cover",
                        border: `1.5px solid ${border}`,
                        background: surfaceBg,
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 16,
                        background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                        color: "#fff",
                        fontWeight: 900,
                        fontSize: 22,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      TP
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 800, color: "#3b82f6", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      Panel de Operación · {state.activeRoleLabel}
                    </div>
                    <h1 style={{ margin: "3px 0 4px", fontSize: 24, fontWeight: 900, letterSpacing: "-0.02em" }}>
                      {state.trabaNombre}
                    </h1>
                    <div style={{ fontSize: 13.5, color: muted }}>
                      Hola, <strong style={{ color: text }}>{state.usuarioNombre}</strong> · <strong>{dashboardReport.totalAves}</strong> aves en registro
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setState((s) => ({ ...s, showNewAveModal: true }))}
                      style={{
                        minHeight: 42,
                        padding: "10px 16px",
                        borderRadius: 12,
                        border: "none",
                        background: "#2563eb",
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      + Nueva Ave
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        tab: "inventario",
                        sexoFilter: "TODOS",
                        estadoFilter: "TODOS",
                        galponFilter: "TODOS",
                      }))
                    }
                    style={{
                      minHeight: 42,
                      padding: "10px 16px",
                      borderRadius: 12,
                      border: `1px solid ${border}`,
                      background: cardBg,
                      color: text,
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Ver Inventario ({dashboardReport.totalAves})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentityDraft({
                        trabaNombre: state.trabaNombre,
                        usuarioNombre: state.usuarioNombre,
                      });
                      setEditingIdentity((v) => !v);
                    }}
                    style={{
                      minHeight: 42,
                      padding: "10px 14px",
                      borderRadius: 12,
                      border: `1px solid ${editingIdentity ? "#2563eb" : border}`,
                      background: editingIdentity ? (isDark ? "rgba(37,99,235,0.18)" : "#eff6ff") : cardBg,
                      color: editingIdentity ? "#2563eb" : muted,
                      fontWeight: 700,
                      fontSize: 12.5,
                      cursor: "pointer",
                    }}
                  >
                    {editingIdentity ? "Cerrar identidad" : "Editar identidad"}
                  </button>
                </div>
              </div>

              {editingIdentity && (
                <form
                  onSubmit={handleSaveIdentity}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: cardBg,
                    border: "1.5px solid #2563eb",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 12,
                    alignItems: "end",
                  }}
                >
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    NOMBRE DE LA TRABA
                    <input
                      value={identityDraft.trabaNombre}
                      onChange={(e) => setIdentityDraft((p) => ({ ...p, trabaNombre: e.target.value }))}
                      placeholder="Ej. Traba La Fortaleza"
                      style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    NOMBRE DEL USUARIO LOGUEADO
                    <input
                      value={identityDraft.usuarioNombre}
                      onChange={(e) => setIdentityDraft((p) => ({ ...p, usuarioNombre: e.target.value }))}
                      placeholder="Ej. Joel Reyes"
                      style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    />
                  </label>
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => setEditingIdentity(false)}
                      style={{ minHeight: 40, padding: "8px 14px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      style={{ minHeight: 40, padding: "8px 16px", borderRadius: 9, border: "none", background: "#2563eb", color: "#fff", fontWeight: 800, fontSize: 12.5, cursor: "pointer" }}
                    >
                      Guardar nombres
                    </button>
                  </div>
                </form>
              )}
            </section>

            {renderBuscadorUX(true)}

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(205px, 1fr))", gap: 14, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase" }}>Plantel Total</div>
                <div style={{ fontSize: 30, fontWeight: 900, margin: "6px 0 4px" }}>{dashboardReport.totalAves}</div>
                <div style={{ fontSize: 12.5, color: muted }}>
                  <strong>{dashboardReport.machosCount}</strong> machos · <strong>{dashboardReport.hembrasCount}</strong> hembras
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#2563eb" }} />
                  <span>Entrenamiento</span>
                </div>
                <div style={{ fontSize: 30, fontWeight: 900, margin: "6px 0 4px", color: "#2563eb" }}>{dashboardReport.enEntrenamientoCount}</div>
                <div style={{ fontSize: 12.5, color: muted }}>
                  {dashboardReport.alertasPeso.length > 0 ? (
                    <span style={{ color: "#dc2626", fontWeight: 700 }}>
                      {dashboardReport.alertasPeso.length} variación(&ge;1 oz)
                    </span>
                  ) : (
                    "Sin alertas de peso"
                  )}
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase" }}>Promedio Oficial</div>
                <div style={{ fontSize: 30, fontWeight: 900, margin: "6px 0 4px", color: "#16a34a" }}>{dashboardReport.promedio}</div>
                <div style={{ fontSize: 12.5, color: muted }}>
                  <strong>{dashboardReport.v}V</strong> · <strong>{dashboardReport.d}D</strong> · <strong>{dashboardReport.t}T</strong> · {dashboardReport.n}N
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase" }}>Montos</span>
                  <button
                    type="button"
                    onClick={() => setShowMontosDashboard((v) => !v)}
                    style={{
                      minHeight: 34,
                      padding: "4px 10px",
                      borderRadius: 8,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: muted,
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {showMontosDashboard ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
                <div style={{ fontSize: 28, fontWeight: 900, margin: "6px 0 4px" }}>
                  {showMontosDashboard ? formatMoneyTotal(dashboardReport.totalMontos) : "••••••"}
                </div>
                <div style={{ fontSize: 12.5, color: muted, display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#8b5cf6" }} />
                  <span>Cría: <strong>{dashboardReport.criasCount}</strong> aves</span>
                </div>
              </div>
            </section>

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 14, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 18 }}>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 4 }}>Estado del Plantel</div>
                <div style={{ fontSize: 12.5, color: muted, marginBottom: 14 }}>Filtra el inventario por estado operativo</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {dashboardReport.porEstado.map((item) => (
                    <div
                      key={item.estado}
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          tab: "inventario",
                          estadoFilter: item.estado,
                          galponFilter: "TODOS",
                        }))
                      }
                      style={{ cursor: "pointer" }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, marginBottom: 5 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 700 }}>
                          <span
                            aria-hidden="true"
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              backgroundColor: item.color,
                              flexShrink: 0,
                            }}
                          />
                          <span>{item.label}</span>
                        </span>
                        <span style={{ color: muted }}>
                          {item.count} ({item.pct}%)
                        </span>
                      </div>
                      <div style={{ height: 8, borderRadius: 999, background: surfaceBg, overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${item.count > 0 ? Math.max(8, item.pct) : 0}%`,
                            height: "100%",
                            borderRadius: 999,
                            background: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 18 }}>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 4 }}>Ocupación por Galpón</div>
                <div style={{ fontSize: 12.5, color: muted, marginBottom: 14 }}>Filtra el inventario por ubicación</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {dashboardReport.porGalpon.map((item) => (
                    <div
                      key={item.galpon}
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          tab: "inventario",
                          galponFilter: item.galpon,
                          estadoFilter: "TODOS",
                        }))
                      }
                      style={{ cursor: "pointer" }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                        <strong>{item.galpon}</strong>
                        <span style={{ color: muted }}>
                          {item.count} ({item.pct}%)
                        </span>
                      </div>
                      <div style={{ height: 8, borderRadius: 999, background: surfaceBg, overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${Math.max(8, item.pct)}%`,
                            height: "100%",
                            borderRadius: 999,
                            background: "#0ea5e9",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {dashboardReport.alertasPeso.length > 0 && (
              <section style={{ background: cardBg, border: "1px solid rgba(220, 38, 38, 0.5)", borderRadius: 16, padding: 18, fontVariantNumeric: "tabular-nums" }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: "#dc2626", marginBottom: 10 }}>
                  Alertas de Variación de Peso (&ge; 1 oz)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
                  {dashboardReport.alertasPeso.map(({ ave, diffOz, ultimoPeso }) => (
                    <div
                      key={ave.id}
                      onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                      style={{
                        minHeight: 54,
                        padding: 12,
                        borderRadius: 12,
                        background: surfaceBg,
                        border: `1px solid ${border}`,
                        borderBottom: isFemaleAve(ave) ? FEMALE_BOTTOM_BORDER : undefined,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: "pointer",
                        fontSize: 13,
                      }}
                    >
                      <div>
                        <strong>#{ave.placa} · {ave.nombre}</strong>
                        <div style={{ fontSize: 12, color: muted }}>Último: {ultimoPeso}</div>
                      </div>
                      <span style={{ padding: "5px 10px", borderRadius: 999, background: "#dc2626", color: "#fff", fontWeight: 800, fontSize: 11.5 }}>
                        {diffOz > 0 ? `+${diffOz.toFixed(1)}` : diffOz.toFixed(1)} oz
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 18, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>Reporte de Nuestros Gallos</div>
                  <div style={{ fontSize: 12.5, color: muted }}>Rendimiento, peso actual y estado de preparación</div>
                </div>
                <button
                  type="button"
                  onClick={() => setState((s) => ({ ...s, tab: "inventario", sexoFilter: "Gallo" }))}
                  style={{
                    minHeight: 38,
                    padding: "7px 14px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: surfaceBg,
                    color: text,
                    fontWeight: 700,
                    fontSize: 12.5,
                    cursor: "pointer",
                  }}
                >
                  Ver todos los gallos
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(255px, 1fr))", gap: 12 }}>
                {dashboardReport.topGallos.map(({ ave, rec, ultimoPeso }) => {
                  const estMeta = getEstadoMeta(ave.estado);
                  return (
                    <div
                      key={ave.id}
                      onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                      style={{
                        padding: 14,
                        borderRadius: 14,
                        background: surfaceBg,
                        border: `1px solid ${border}`,
                        borderBottom: isFemaleAve(ave) ? FEMALE_BOTTOM_BORDER : undefined,
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        cursor: "pointer",
                      }}
                    >
                      <img
                        src={getBirdImageSrc(ave)}
                        alt={ave.nombre}
                        onError={(e) => {
                          e.currentTarget.src = makeBirdSvgDataUrl(ave.plumaje, ave.sexo);
                        }}
                        style={{ width: 52, height: 52, borderRadius: 12, objectFit: "cover", border: `1px solid ${border}`, background: cardBg, flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: 14.5 }}>
                          #{ave.placa} · {ave.nombre}
                        </div>
                        <div style={{ fontSize: 12, color: muted, display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap", marginTop: 3 }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: text, fontWeight: 700 }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: estMeta.color }} />
                            {estMeta.label}
                          </span>
                          <span>· {ave.galpon}</span>
                        </div>
                        <div style={{ fontSize: 12, marginTop: 4 }}>
                          <strong>{rec.textoCorto}</strong> · Prom. <strong>{rec.promedio}</strong> · {formatPeso(ultimoPeso)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {state.tab === "inventario" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Inventario ({filteredAves.length})</h1>
                <div style={{ fontSize: 12.5, color: muted }}>Gestión de aves, estados, galpones y pesajes</div>
              </div>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setState((s) => ({ ...s, showNewAveModal: true }))}
                  style={{ minHeight: 42, padding: "9px 16px", borderRadius: 11, border: "none", background: "#2563eb", color: "#fff", fontWeight: 800, fontSize: 13, cursor: "pointer" }}
                >
                  + Nueva Ave
                </button>
              )}
            </div>

            {renderBuscadorUX(false)}

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, fontVariantNumeric: "tabular-nums" }}>
              <select
                value={state.sexoFilter}
                onChange={(e) => setState((s) => ({ ...s, sexoFilter: e.target.value }))}
                style={{ minHeight: 42, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
              >
                <option value="TODOS">Sexo: Todos</option>
                <option value="Gallo">Gallo</option>
                <option value="Pollo">Pollo</option>
                <option value="Gallina">Gallina</option>
                <option value="Polla">Polla</option>
              </select>

              <select
                value={state.estadoFilter}
                onChange={(e) => setState((s) => ({ ...s, estadoFilter: e.target.value }))}
                style={{ minHeight: 42, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
              >
                <option value="TODOS">Estado: Todos</option>
                {ESTADOS_AVE.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>

              <select
                value={state.galponFilter}
                onChange={(e) => setState((s) => ({ ...s, galponFilter: e.target.value }))}
                style={{ minHeight: 42, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
              >
                <option value="TODOS">Galpón: Todos</option>
                <option value="Galpón A">Galpón A</option>
                <option value="Galpón B">Galpón B</option>
                <option value="Galpón C">Galpón C</option>
                <option value="Galpón D">Galpón D</option>
              </select>

              <button
                type="button"
                onClick={() => setShowMoreInventoryFilters((v) => !v)}
                style={{
                  minHeight: 42,
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: `1px solid ${showMoreInventoryFilters || activeSecondaryFiltersCount > 0 ? "#2563eb" : border}`,
                  background: showMoreInventoryFilters || activeSecondaryFiltersCount > 0
                    ? (isDark ? "rgba(37,99,235,0.18)" : "#eff6ff")
                    : cardBg,
                  color: showMoreInventoryFilters || activeSecondaryFiltersCount > 0 ? "#2563eb" : text,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {showMoreInventoryFilters
                  ? "Menos filtros"
                  : activeSecondaryFiltersCount > 0
                  ? `Más filtros (${activeSecondaryFiltersCount})`
                  : "Más filtros"}
              </button>
            </div>

            {showMoreInventoryFilters && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 10, padding: 14, borderRadius: 14, background: cardBg, border: `1px solid ${border}`, fontVariantNumeric: "tabular-nums" }}>
                <select value={state.marcajeFilter} onChange={(e) => setState((s) => ({ ...s, marcajeFilter: e.target.value }))} style={{ minHeight: 40, padding: "8px 11px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}>
                  <option value="TODOS">Marcaje: Todos</option>
                  {Array.from({ length: 16 }, (_, idx) => (
                    <option key={idx} value={String(idx)}>Marcaje {idx}</option>
                  ))}
                </select>
                <select value={state.yearFilter} onChange={(e) => setState((s) => ({ ...s, yearFilter: e.target.value }))} style={{ minHeight: 40, padding: "8px 11px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}>
                  <option value="TODOS">Año: Todos</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
                <select value={state.castadorFilter} onChange={(e) => setState((s) => ({ ...s, castadorFilter: e.target.value }))} style={{ minHeight: 40, padding: "8px 11px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}>
                  <option value="TODOS">Castador: Todos</option>
                  <option value="PROPIO">PROPIO</option>
                  <option value="Don Tomás">Don Tomás</option>
                  <option value="Reyes">Reyes</option>
                </select>
              </div>
            )}

            {canEdit && state.selectedIds.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: 14, borderRadius: 14, background: cardBg, border: "1.5px solid #2563eb", fontVariantNumeric: "tabular-nums" }}>
                <strong style={{ fontSize: 13.5 }}>{state.selectedIds.length} {state.selectedIds.length === 1 ? "ave seleccionada" : "aves seleccionadas"}</strong>
                <select value={bulkGalpon} onChange={(e) => setBulkGalpon(e.target.value)} style={{ minHeight: 40, padding: "7px 11px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}>
                  <option value="Galpón A">Galpón A</option>
                  <option value="Galpón B">Galpón B</option>
                  <option value="Galpón C">Galpón C</option>
                  <option value="Galpón D">Galpón D</option>
                </select>
                <select value={bulkEstado} onChange={(e) => setBulkEstado(e.target.value)} style={{ minHeight: 40, padding: "7px 11px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}>
                  <option value="">Mantener estado</option>
                  {ESTADOS_AVE.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={handleBulkMove} style={{ minHeight: 40, padding: "8px 15px", borderRadius: 10, border: "none", background: "#2563eb", color: "#fff", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
                  Mover aves
                </button>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14, fontVariantNumeric: "tabular-nums" }}>
              {filteredAves.map((ave) => {
                const rec = getRecordSummary(ave.peleas);
                const lastPeso = ave.pesos?.[ave.pesos.length - 1];
                const salud = normalizeSalud(ave.salud);
                const checked = state.selectedIds.includes(ave.id);
                const birdImgSrc = getBirdImageSrc(ave);
                const isFemale = isFemaleAve(ave);
                return (
                  <div
                    key={ave.id}
                    style={{
                      background: cardBg,
                      border: checked ? "1.5px solid #2563eb" : `1px solid ${border}`,
                      borderBottom: isFemale ? FEMALE_BOTTOM_BORDER : undefined,
                      borderRadius: 16,
                      padding: 16,
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        <img
                          src={birdImgSrc}
                          alt={`Foto de ${ave.nombre}`}
                          onError={(e) => {
                            e.currentTarget.src = makeBirdSvgDataUrl(ave.plumaje, ave.sexo);
                          }}
                          style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg, flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: 16, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            #{ave.placa} · {ave.nombre}
                          </div>
                          <div style={{ fontSize: 12.5, color: muted, marginTop: 2 }}>
                            {ave.sexo} · {ave.plumaje} · Marcaje {ave.marcaje}
                          </div>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        aria-label={`Seleccionar #${ave.placa} ${ave.nombre}`}
                        checked={checked}
                        onChange={() =>
                          setState((s) => ({
                            ...s,
                            selectedIds: checked ? s.selectedIds.filter((x) => x !== ave.id) : [...s.selectedIds, ave.id],
                          }))
                        }
                        style={{ width: 20, height: 20, minHeight: 20, cursor: "pointer", flexShrink: 0, accentColor: "#2563eb" }}
                      />
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <EstadoBadge estado={ave.estado} border={border} surfaceBg={surfaceBg} text={text} />
                      <span style={{ fontSize: 13, fontWeight: 600, color: muted }}>{ave.galpon}</span>
                    </div>

                    <div
                      aria-label="Resumen de salud"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(4, 1fr)",
                        gap: 6,
                      }}
                    >
                      {SALUD_CATEGORIAS.map((cat) => {
                        const isOk = Boolean(salud[cat.key]?.aplicado);
                        const shortLabel = cat.label.slice(0, 3);
                        return (
                          <span
                            key={cat.key}
                            title={`${cat.label}: ${isOk ? "Registrado" : "Sin registro"}${salud[cat.key]?.fecha ? ` (${salud[cat.key].fecha})` : ""}`}
                            aria-label={`${cat.label}: ${isOk ? "Registrado" : "Sin registro"}`}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 4,
                              padding: "5px 6px",
                              borderRadius: 8,
                              fontSize: 11.5,
                              fontWeight: 800,
                              background: isOk ? "rgba(22, 163, 74, 0.14)" : "rgba(220, 38, 38, 0.14)",
                              border: `1px solid ${isOk ? "rgba(22, 163, 74, 0.45)" : "rgba(220, 38, 38, 0.42)"}`,
                              color: isOk ? "#16a34a" : "#dc2626",
                            }}
                          >
                            <span>{shortLabel}</span>
                            <span>{isOk ? "✓" : "✕"}</span>
                          </span>
                        );
                      })}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, paddingTop: 8, borderTop: `1px solid ${border}` }}>
                      <span>Récord: <strong>{rec.textoCorto}</strong></span>
                      <span>Peso: <strong>{formatPeso(lastPeso)}</strong></span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                      style={{
                        minHeight: 42,
                        padding: "9px 14px",
                        borderRadius: 10,
                        border: `1px solid ${border}`,
                        background: surfaceBg,
                        color: text,
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      Abrir ficha
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {state.tab === "ficha" && activeAve && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, fontVariantNumeric: "tabular-nums" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, tab: "inventario" }))}
                style={{
                  minHeight: 40,
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: cardBg,
                  color: text,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>← Volver al inventario</span>
              </button>
            </div>

            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderBottom: isActiveFemale ? FEMALE_BOTTOM_BORDER : undefined,
                borderRadius: 16,
                padding: isMobile ? 0 : 16,
                overflow: "hidden",
              }}
            >
              {isMobile ? (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: 270,
                      background: surfaceBg,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={getBirdImageSrc(activeAve)}
                      alt={`Foto de ${activeAve.nombre}`}
                      onError={(e) => {
                        e.currentTarget.src = makeBirdSvgDataUrl(activeAve.plumaje, activeAve.sexo);
                      }}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "50% 22%",
                        display: "block",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: "20%",
                        background: `linear-gradient(to top, ${cardBg} 0%, transparent 100%)`,
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: 16,
                        right: 16,
                        bottom: 8,
                        zIndex: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 21,
                          fontWeight: 900,
                          lineHeight: 1.15,
                          textShadow: isDark
                            ? "0 2px 10px rgba(0, 0, 0, 0.72)"
                            : "0 1px 8px rgba(255, 255, 255, 0.85)",
                        }}
                      >
                        #{activeAve.placa} — {activeAve.nombre}
                      </span>
                      <EstadoBadge estado={activeAve.estado} border={border} surfaceBg={surfaceBg} text={text} />
                    </div>
                  </div>

                  <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ fontSize: 13, color: muted }}>
                      {activeAve.sexo} · {activeAve.plumaje} · Marcaje {activeAve.marcaje} · {activeAve.galpon}
                    </div>

                    <div style={{ fontWeight: 800, fontSize: 14.5 }}>
                      Récord {activeRecord.textoCorto} · Promedio {activeRecord.promedio}
                    </div>

                    {canEdit && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingTop: 4 }}>
                        <button
                          type="button"
                          onClick={() => setIsEditingAve((v) => !v)}
                          style={{
                            minHeight: 40,
                            padding: "8px 14px",
                            borderRadius: 10,
                            border: `1px solid ${isEditingAve ? "#2563eb" : border}`,
                            background: isEditingAve ? "#2563eb" : surfaceBg,
                            color: isEditingAve ? "#fff" : text,
                            fontWeight: 700,
                            fontSize: 12.5,
                            cursor: "pointer",
                          }}
                        >
                          {isEditingAve ? "Cerrar edición" : "Editar perfil / Foto"}
                        </button>
                        {hasNonDefaultPhoto && (
                          <button
                            type="button"
                            onClick={handleResetDefaultPngPhoto}
                            style={{
                              minHeight: 40,
                              padding: "8px 14px",
                              borderRadius: 10,
                              border: `1px solid ${border}`,
                              background: surfaceBg,
                              color: text,
                              fontWeight: 700,
                              fontSize: 12.5,
                              cursor: "pointer",
                            }}
                          >
                            Restablecer foto (.png)
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img
                      src={getBirdImageSrc(activeAve)}
                      alt={`Foto de ${activeAve.nombre}`}
                      onError={(e) => {
                        e.currentTarget.src = makeBirdSvgDataUrl(activeAve.plumaje, activeAve.sexo);
                      }}
                      style={{ width: 68, height: 68, borderRadius: 14, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg, flexShrink: 0 }}
                    />
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 20, fontWeight: 800 }}>#{activeAve.placa} — {activeAve.nombre}</span>
                        <EstadoBadge estado={activeAve.estado} border={border} surfaceBg={surfaceBg} text={text} />
                      </div>
                      <div style={{ fontSize: 13, color: muted, marginTop: 4 }}>
                        {activeAve.sexo} · {activeAve.plumaje} · Marcaje {activeAve.marcaje} · Castador: {activeAve.castador}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                    <div style={{ fontWeight: 800, fontSize: 15, marginRight: 4 }}>
                      Récord {activeRecord.textoCorto} · Promedio {activeRecord.promedio}
                    </div>
                    {canEdit && (
                      <>
                        {hasNonDefaultPhoto && (
                          <button
                            type="button"
                            onClick={handleResetDefaultPngPhoto}
                            style={{
                              minHeight: 40,
                              padding: "8px 13px",
                              borderRadius: 10,
                              border: `1px solid ${border}`,
                              background: surfaceBg,
                              color: text,
                              fontWeight: 700,
                              fontSize: 12.5,
                              cursor: "pointer",
                            }}
                          >
                            Restablecer foto (.png)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setIsEditingAve((v) => !v)}
                          style={{
                            minHeight: 40,
                            padding: "8px 14px",
                            borderRadius: 10,
                            border: `1px solid ${isEditingAve ? "#2563eb" : border}`,
                            background: isEditingAve ? "#2563eb" : surfaceBg,
                            color: isEditingAve ? "#fff" : text,
                            fontWeight: 700,
                            fontSize: 12.5,
                            cursor: "pointer",
                          }}
                        >
                          {isEditingAve ? "Cerrar edición" : "Editar perfil / Foto"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {isEditingAve && canEdit && (
                <form
                  onSubmit={handleSaveAveEdit}
                  style={{
                    margin: isMobile ? "0 16px 16px" : "14px 0 0",
                    padding: 14,
                    borderRadius: 12,
                    background: surfaceBg,
                    border: "1px solid #2563eb",
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <strong style={{ fontSize: 14 }}>Editar Perfil y Foto del Ave</strong>
                    {activeDefaultPng && (
                      <button
                        type="button"
                        onClick={handleResetDefaultPngPhoto}
                        style={{
                          minHeight: 36,
                          padding: "6px 12px",
                          borderRadius: 8,
                          border: `1px solid ${border}`,
                          background: cardBg,
                          color: text,
                          fontWeight: 700,
                          fontSize: 12,
                          cursor: "pointer",
                        }}
                      >
                        Restablecer foto por defecto ({activeDefaultPng})
                      </button>
                    )}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, padding: 12, borderRadius: 10, background: cardBg, border: `1px solid ${border}` }}>
                    <img
                      src={getBirdImageSrc({ ...activeAve, fotoUrl: editAveForm.fotoUrl, plumaje: editAveForm.plumaje, sexo: editAveForm.sexo })}
                      alt="Vista previa"
                      onError={(e) => {
                        e.currentTarget.src = makeBirdSvgDataUrl(editAveForm.plumaje, editAveForm.sexo);
                      }}
                      style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg, flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 190, display: "flex", flexDirection: "column", gap: 8 }}>
                      <label style={{ fontSize: 12, fontWeight: 700 }}>
                        Actualizar imagen:
                        <input type="file" accept="image/*" onChange={handleEditPhotoUpload} style={{ display: "block", marginTop: 6, fontSize: 12 }} />
                      </label>
                      <input
                        placeholder="Ruta o URL de foto (opcional)"
                        value={editAveForm.fotoUrl}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, fotoUrl: e.target.value }))}
                        style={{ minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 12.5 }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
                    <label style={{ fontSize: 12, color: muted }}>
                      Placa {!canEditPlaca && <span style={{ color: "#d97706" }}>(Solo admin)</span>}
                      <input
                        required
                        disabled={!canEditPlaca}
                        value={editAveForm.placa}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, placa: e.target.value }))}
                        style={{
                          width: "100%",
                          marginTop: 5,
                          minHeight: 40,
                          padding: "8px 11px",
                          borderRadius: 8,
                          border: `1px solid ${border}`,
                          background: !canEditPlaca ? cardBg : surfaceBg,
                          color: !canEditPlaca ? muted : text,
                          fontSize: 13,
                          cursor: !canEditPlaca ? "not-allowed" : "text",
                        }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Nombre
                      <input
                        value={editAveForm.nombre}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, nombre: e.target.value }))}
                        style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Sexo
                      <select
                        value={editAveForm.sexo}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, sexo: e.target.value }))}
                        style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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
                        style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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
                        style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                      >
                        {ESTADOS_AVE.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Galpón
                      <select
                        value={editAveForm.galpon}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, galpon: e.target.value }))}
                        style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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
                        style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Castador
                      <input
                        value={editAveForm.castador}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, castador: e.target.value }))}
                        style={{ width: "100%", marginTop: 5, minHeight: 40, padding: "8px 11px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                      />
                    </label>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                    <button type="button" onClick={() => setIsEditingAve(false)} style={{ minHeight: 40, padding: "8px 14px", borderRadius: 9, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 700, cursor: "pointer" }}>
                      Cancelar
                    </button>
                    <button type="submit" style={{ minHeight: 40, padding: "8px 16px", borderRadius: 9, border: "none", background: "#16a34a", color: "#fff", fontWeight: 800, cursor: "pointer" }}>
                      Guardar cambios
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <strong>Registro de Salud</strong>
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: surfaceBg,
                    border: `1px solid ${border}`,
                    fontSize: 12,
                    fontWeight: 800,
                    color: saludCompletosCount === SALUD_CATEGORIAS.length ? "#16a34a" : text,
                  }}
                >
                  {saludCompletosCount} de {SALUD_CATEGORIAS.length} al día
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, marginBottom: 14 }}>
                {SALUD_CATEGORIAS.map((cat) => {
                  const item = activeSalud[cat.key] || { aplicado: false, fecha: "", detalle: "" };
                  const isOk = Boolean(item.aplicado);
                  return (
                    <div
                      key={cat.key}
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        background: surfaceBg,
                        border: `1px solid ${isOk ? "rgba(22, 163, 74, 0.4)" : "rgba(220, 38, 38, 0.35)"}`,
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 800, fontSize: 14 }}>{cat.label}</span>
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => handleToggleSaludCategoria(cat.key)}
                          title={canEdit ? "Cambiar estado de registro" : "Solo lectura"}
                          aria-label={`${cat.label}: ${isOk ? "Registrado (Check verde)" : "Sin registro (X roja)"}`}
                          style={{
                            minWidth: 34,
                            minHeight: 34,
                            width: 34,
                            height: 34,
                            borderRadius: 9,
                            border: isOk ? "1px solid rgba(22, 163, 74, 0.5)" : "1px solid rgba(220, 38, 38, 0.5)",
                            background: isOk ? "rgba(22, 163, 74, 0.16)" : "rgba(220, 38, 38, 0.16)",
                            color: isOk ? "#16a34a" : "#dc2626",
                            fontWeight: 900,
                            fontSize: 15,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: canEdit ? "pointer" : "default",
                            flexShrink: 0,
                          }}
                        >
                          {isOk ? "✓" : "✕"}
                        </button>
                      </div>

                      <div style={{ fontSize: 12, fontWeight: 700, color: isOk ? "#16a34a" : "#dc2626" }}>
                        {isOk ? `Registrado${item.fecha ? ` · ${item.fecha}` : ""}` : "Sin registro"}
                      </div>

                      {item.detalle && (
                        <div style={{ fontSize: 12, color: muted, lineHeight: 1.35 }}>
                          {item.detalle}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {canEdit && (
                <form
                  onSubmit={handleSaveSaludRegistro}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    alignItems: "center",
                    paddingTop: 10,
                    borderTop: `1px solid ${border}`,
                  }}
                >
                  <select
                    aria-label="Categoría de salud"
                    value={saludForm.categoria}
                    onChange={(e) => setSaludForm((p) => ({ ...p, categoria: e.target.value }))}
                    style={{
                      minHeight: 42,
                      padding: "8px 12px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: text,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {SALUD_CATEGORIAS.map((cat) => (
                      <option key={cat.key} value={cat.key}>
                        {cat.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    aria-label="Fecha del registro de salud"
                    value={saludForm.fecha}
                    onChange={(e) => setSaludForm((p) => ({ ...p, fecha: e.target.value }))}
                    style={{
                      minHeight: 42,
                      padding: "8px 12px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: text,
                      fontSize: 13,
                    }}
                  />

                  <input
                    value={saludForm.detalle}
                    onChange={(e) => setSaludForm((p) => ({ ...p, detalle: e.target.value }))}
                    placeholder="Producto, dosis o nota (opcional)..."
                    style={{
                      flex: 1,
                      minWidth: 180,
                      minHeight: 42,
                      padding: "8px 12px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: text,
                      fontSize: 13,
                    }}
                  />

                  <button
                    type="submit"
                    style={{
                      minHeight: 42,
                      padding: "8px 16px",
                      borderRadius: 10,
                      border: "none",
                      background: "#16a34a",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Guardar registro
                  </button>
                </form>
              )}
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <strong>Entrenamiento y Pesos (Lb · Oz · Décimas)</strong>
                {pesoAlerta1Oz && (
                  <span style={{ background: "#dc2626", color: "#fff", padding: "4px 11px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                    Alerta: variación de {pesoAlerta1Oz} oz (&ge; 1 oz)
                  </span>
                )}
              </div>

              <form onSubmit={handleSavePeso} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
                {[
                  { label: "Lb", key: "lb", min: 0, max: 10 },
                  { label: "Oz", key: "oz", min: 0, max: 15 },
                  { label: "Déc", key: "dec", min: 0, max: 9 },
                ].map((unit) => (
                  <div
                    key={unit.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: surfaceBg,
                      padding: "6px 10px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      minHeight: 44,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 700, color: muted }}>{unit.label}</span>
                    <button
                      type="button"
                      disabled={!canEdit}
                      aria-label={`Disminuir ${unit.label}`}
                      onClick={() => setCuidoForm((prev) => ({ ...prev, [unit.key]: Math.max(unit.min, Number(prev[unit.key]) - 1) }))}
                      style={{ minWidth: 36, minHeight: 36, width: 36, height: 36, borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 800, fontSize: 16, cursor: canEdit ? "pointer" : "not-allowed" }}
                    >
                      -
                    </button>
                    <strong style={{ minWidth: 22, textAlign: "center", fontSize: 15 }}>{cuidoForm[unit.key]}</strong>
                    <button
                      type="button"
                      disabled={!canEdit}
                      aria-label={`Aumentar ${unit.label}`}
                      onClick={() => setCuidoForm((prev) => ({ ...prev, [unit.key]: Math.min(unit.max, Number(prev[unit.key]) + 1) }))}
                      style={{ minWidth: 36, minHeight: 36, width: 36, height: 36, borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 800, fontSize: 16, cursor: canEdit ? "pointer" : "not-allowed" }}
                    >
                      +
                    </button>
                  </div>
                ))}
                <input
                  value={cuidoForm.notaPeso}
                  onChange={(e) => setCuidoForm((prev) => ({ ...prev, notaPeso: e.target.value }))}
                  placeholder="Nota del pesaje..."
                  style={{ flex: 1, minWidth: 165, minHeight: 44, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                />
                {canEdit && (
                  <button
                    type="submit"
                    style={{ minHeight: 44, padding: "8px 16px", borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: 800, fontSize: 13, cursor: "pointer" }}
                  >
                    Guardar peso
                  </button>
                )}
              </form>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {(activeAve.pesos || []).map((p, idx) => (
                  <div key={idx} style={{ minHeight: 38, display: "inline-flex", alignItems: "center", padding: "8px 12px", borderRadius: 10, background: surfaceBg, border: `1px solid ${border}`, fontSize: 13 }}>
                    <strong>{p.fecha}:</strong>&nbsp;{formatPeso(p)} {p.nota ? `· ${p.nota}` : ""}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                <strong>Linaje, Consanguinidad y Árbol Genealógico</strong>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      background: consanguinidad.pct >= 12.5 ? "rgba(217, 119, 6, 0.16)" : surfaceBg,
                      color: consanguinidad.pct >= 12.5 ? "#d97706" : text,
                      border: `1px solid ${consanguinidad.pct >= 12.5 ? "rgba(217, 119, 6, 0.45)" : border}`,
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    Consanguinidad: {consanguinidad.pct}%
                  </span>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setIsEditingLineage((v) => !v)}
                      style={{
                        minHeight: 38,
                        padding: "7px 13px",
                        borderRadius: 9,
                        border: `1px solid ${isEditingLineage ? "#2563eb" : border}`,
                        background: isEditingLineage ? "#2563eb" : surfaceBg,
                        color: isEditingLineage ? "#fff" : text,
                        fontWeight: 700,
                        fontSize: 12.5,
                        cursor: "pointer",
                      }}
                    >
                      {isEditingLineage ? "Cerrar linaje" : "Editar linaje"}
                    </button>
                  )}
                </div>
              </div>

              <div style={{ fontSize: 13, color: muted, marginBottom: 12, display: "flex", flexWrap: "wrap", gap: 12 }}>
                <span>
                  Padre: <strong style={{ color: text }}>{padre ? `#${padre.placa} ${padre.nombre}` : activeAve.padreId || "No registrado"}</strong>
                </span>
                <span>
                  Madre: <strong style={{ color: text }}>{madre ? `#${madre.placa} ${madre.nombre}` : activeAve.madreId || "No registrado"}</strong>
                </span>
              </div>

              <ArbolGenealogicoInteractivo
                ave={activeAve}
                aves={state.aves}
                onSelectFicha={(targetId) => setState((s) => ({ ...s, activeAveId: targetId, tab: "ficha" }))}
                onSaveLineage={handleSaveLineageForAve}
                onToggleChildLink={handleToggleChildLink}
                canEdit={canEdit}
                isDark={isDark}
                border={border}
                cardBg={cardBg}
                bg={surfaceBg}
                text={text}
                muted={muted}
              />
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                <strong>Récord de Peleas (incluye Nulas)</strong>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, showPeleaModal: true }))}
                    style={{ minHeight: 38, padding: "7px 13px", borderRadius: 9, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}
                  >
                    + Registrar pelea
                  </button>
                )}
              </div>
              <div style={{ fontSize: 13, color: muted, marginBottom: 12, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span>
                  Victorias: <strong>{activeRecord.v}</strong> · Derrotas: <strong>{activeRecord.d}</strong> · Tablas: <strong>{activeRecord.t}</strong> · Nulas: <strong>{activeRecord.n}</strong>
                </span>
                {(() => {
                  const peleasConMonto = (activeAve.peleas || []).filter((item) => String(item.apuesta || "").trim().length > 0);
                  if (!peleasConMonto.length) return null;
                  const sumaTotal = peleasConMonto.reduce((acc, item) => acc + parseMontoNumber(item.apuesta), 0);
                  return (
                    <span style={{ fontWeight: 700, color: text }}>
                      Total montos ({peleasConMonto.length}): {formatMoneyTotal(sumaTotal)}
                    </span>
                  );
                })()}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(activeAve.peleas || []).map((p) => {
                  const badgeColor =
                    p.resultado === "Ganó"
                      ? "#16a34a"
                      : p.resultado === "Perdió"
                      ? "#ef4444"
                      : p.resultado === "Tabla"
                      ? "#d97706"
                      : "#64748b";
                  return (
                    <div
                      key={p.id}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 12,
                        background: surfaceBg,
                        border: `1px solid ${border}`,
                        fontSize: 13,
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span
                          style={{
                            padding: "3px 9px",
                            borderRadius: 999,
                            background: badgeColor,
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: 11.5,
                          }}
                        >
                          {p.resultado}
                        </span>
                        <span>
                          vs <strong>{p.oponente}</strong> · {p.coliseo} ({p.torneo}) · {p.tiempo}
                        </span>
                      </div>
                      {p.apuesta ? (
                        canEdit ? (
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: muted }}>
                            <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                              <span>Monto:</span>
                              <input
                                value={p.apuesta}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setState((s) => ({
                                    ...s,
                                    aves: s.aves.map((a) =>
                                      a.id !== activeAve.id
                                        ? a
                                        : {
                                            ...a,
                                            peleas: (a.peleas || []).map((item) =>
                                              item.id === p.id ? { ...item, apuesta: val } : item
                                            ),
                                          }
                                    ),
                                  }));
                                }}
                                placeholder="Sin monto"
                                style={{
                                  width: 102,
                                  minHeight: 36,
                                  padding: "6px 9px",
                                  borderRadius: 8,
                                  border: `1px solid ${border}`,
                                  background: cardBg,
                                  color: text,
                                  fontWeight: 700,
                                  fontSize: 12,
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setState((s) => ({
                                  ...s,
                                  aves: s.aves.map((a) =>
                                    a.id !== activeAve.id
                                      ? a
                                      : {
                                          ...a,
                                          peleas: (a.peleas || []).map((item) =>
                                            item.id === p.id ? { ...item, apuesta: "" } : item
                                          ),
                                        }
                                  ),
                                }))
                              }
                              style={{
                                minHeight: 36,
                                padding: "6px 10px",
                                borderRadius: 8,
                                border: `1px solid ${border}`,
                                background: cardBg,
                                color: muted,
                                fontSize: 11.5,
                                fontWeight: 700,
                                cursor: "pointer",
                              }}
                            >
                              Quitar
                            </button>
                          </div>
                        ) : (
                          <strong>{p.apuesta}</strong>
                        )
                      ) : canEdit ? (
                        <button
                          type="button"
                          onClick={() =>
                            setState((s) => ({
                              ...s,
                              aves: s.aves.map((a) =>
                                a.id !== activeAve.id
                                  ? a
                                  : {
                                      ...a,
                                      peleas: (a.peleas || []).map((item) =>
                                        item.id === p.id ? { ...item, apuesta: " " } : item
                                      ),
                                    }
                              ),
                            }))
                          }
                          style={{
                            minHeight: 36,
                            padding: "6px 11px",
                            borderRadius: 8,
                            border: `1px solid ${border}`,
                            background: cardBg,
                            color: muted,
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          + Monto
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <strong>Chat por ave</strong>
                <span style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                  {(activeAve.chat || []).length} {(activeAve.chat || []).length === 1 ? "nota" : "notas"}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                {(activeAve.chat || []).map((m, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: surfaceBg,
                      border: `1px solid ${border}`,
                      fontSize: 13,
                      lineHeight: 1.4,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 3 }}>
                      <strong>{m.autor}</strong>
                      <span style={{ fontSize: 11.5, color: muted }}>{m.hora}</span>
                    </div>
                    <div>{m.texto}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendChat} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  value={cuidoForm.chatMsg}
                  onChange={(e) => setCuidoForm((prev) => ({ ...prev, chatMsg: e.target.value }))}
                  placeholder="Escribir nota en el chat del ave..."
                  style={{
                    flex: 1,
                    minHeight: 44,
                    padding: "9px 12px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: surfaceBg,
                    color: text,
                    fontSize: 13.5,
                  }}
                />
                <button
                  type="submit"
                  style={{
                    minHeight: 44,
                    padding: "9px 16px",
                    borderRadius: 10,
                    border: "none",
                    background: "#2563eb",
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Enviar
                </button>
              </form>
            </div>
          </div>
        )}

        {state.tab === "cruces" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, fontVariantNumeric: "tabular-nums" }}>
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 16,
                padding: 18,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Simulador de Cruces y Reproducción</h2>
                  <div style={{ fontSize: 12.5, color: muted, marginTop: 3 }}>
                    Evalúa compatibilidad, linaje compartido y consanguinidad estimada antes de emparejar
                  </div>
                </div>
                <span
                  style={{
                    padding: "5px 12px",
                    borderRadius: 999,
                    background: surfaceBg,
                    border: `1px solid ${border}`,
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {machosDisponibles.length} machos · {hembrasDisponibles.length} hembras
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                  SEMENTAL / PADRE
                  <select
                    value={crucePadreId}
                    onChange={(e) => setCrucePadreId(e.target.value)}
                    style={{
                      width: "100%",
                      marginTop: 5,
                      minHeight: 42,
                      padding: "8px 12px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: text,
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <option value="">Seleccionar macho...</option>
                    {machosDisponibles.map((m) => (
                      <option key={m.id} value={m.id}>
                        #{m.placa} · {m.nombre} ({m.plumaje})
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                  MADRE / REPRODUCTORA
                  <select
                    value={cruceMadreId}
                    onChange={(e) => setCruceMadreId(e.target.value)}
                    style={{
                      width: "100%",
                      marginTop: 5,
                      minHeight: 42,
                      padding: "8px 12px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: text,
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <option value="">Seleccionar hembra...</option>
                    {hembrasDisponibles.map((h) => (
                      <option key={h.id} value={h.id}>
                        #{h.placa} · {h.nombre} ({h.plumaje})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {crucePadre && cruceMadre && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: surfaceBg,
                    border: `1px solid ${border}`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <div style={{ fontWeight: 800, fontSize: 14.5 }}>
                      #{crucePadre.placa} {crucePadre.nombre} × #{cruceMadre.placa} {cruceMadre.nombre}
                    </div>
                    <span
                      style={{
                        padding: "4px 11px",
                        borderRadius: 999,
                        background: cruceConsanguinidad >= 12.5 ? "#d97706" : "#16a34a",
                        color: "#fff",
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      Consanguinidad estimada: {cruceConsanguinidad}%
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, fontSize: 12.5 }}>
                    <div style={{ padding: 10, borderRadius: 10, background: cardBg, border: `1px solid ${border}` }}>
                      <div style={{ color: muted, fontWeight: 700, fontSize: 11 }}>PADRE</div>
                      <div style={{ fontWeight: 800, marginTop: 3 }}>
                        #{crucePadre.placa} · {crucePadre.nombre}
                      </div>
                      <div style={{ color: muted, marginTop: 2 }}>
                        {crucePadre.plumaje} · Récord {getRecordSummary(crucePadre.peleas).textoCorto}
                      </div>
                    </div>

                    <div style={{ padding: 10, borderRadius: 10, background: cardBg, border: `1px solid ${border}`, borderBottom: FEMALE_BOTTOM_BORDER }}>
                      <div style={{ color: muted, fontWeight: 700, fontSize: 11 }}>MADRE</div>
                      <div style={{ fontWeight: 800, marginTop: 3 }}>
                        #{cruceMadre.placa} · {cruceMadre.nombre}
                      </div>
                      <div style={{ color: muted, marginTop: 2 }}>
                        {cruceMadre.plumaje} · Marcaje {cruceMadre.marcaje}
                      </div>
                    </div>

                    <div style={{ padding: 10, borderRadius: 10, background: cardBg, border: `1px solid ${border}` }}>
                      <div style={{ color: muted, fontWeight: 700, fontSize: 11 }}>CRÍAS REGISTRADAS</div>
                      <div style={{ fontWeight: 800, marginTop: 3 }}>{cruceHijos.length} ejemplares</div>
                      <div style={{ color: muted, marginTop: 2 }}>
                        {cruceHijos.length > 0
                          ? cruceHijos.map((ch) => `#${ch.placa}`).join(", ")
                          : "Sin crías vinculadas aún"}
                      </div>
                    </div>
                  </div>

                  {canEdit && (
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 }}>
                      <button
                        type="button"
                        onClick={() =>
                          setState((s) => ({
                            ...s,
                            showNewAveModal: true,
                          }))
                        }
                        style={{
                          minHeight: 40,
                          padding: "8px 15px",
                          borderRadius: 10,
                          border: "none",
                          background: "#2563eb",
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 12.5,
                          cursor: "pointer",
                        }}
                      >
                        + Registrar cría de este cruce
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}

        {state.tab === "coliseo" && (
          <section style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Coliseo y Historial de Peleas</h2>
            <div style={{ fontSize: 13, color: muted }}>
              Promedio oficial acumulado: <strong style={{ color: text }}>{dashboardReport.promedio}</strong> ({dashboardReport.v}V · {dashboardReport.d}D · {dashboardReport.t}T · {dashboardReport.n}N)
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {state.aves.flatMap((ave) =>
                (ave.peleas || []).map((p) => (
                  <div
                    key={`${ave.id}-${p.id}`}
                    onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: surfaceBg,
                      border: `1px solid ${border}`,
                      borderBottom: isFemaleAve(ave) ? FEMALE_BOTTOM_BORDER : undefined,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 8,
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <strong>#{ave.placa} · {ave.nombre}</strong> — {p.resultado} vs <strong>{p.oponente}</strong> ({p.coliseo})
                    </div>
                    <div style={{ color: muted, fontWeight: 700 }}>
                      {p.fecha} · {p.tiempo} {p.apuesta ? `· ${p.apuesta}` : ""}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {state.tab === "equipo" && (
          <section style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Equipo y Permisos</h2>
            <div style={{ fontSize: 13, color: muted }}>Selecciona el rol activo para probar permisos de edición en la traba:</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {[
                { role: "ADMIN", label: "Administrador" },
                { role: "ENCARGADO", label: "Encargado de Galpón" },
                { role: "LECTOR", label: "Consulta / Invitado" },
              ].map((r) => {
                const active = state.activeRole === r.role;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        activeRole: r.role,
                        activeRoleLabel: r.label,
                      }))
                    }
                    style={{
                      minHeight: 42,
                      padding: "9px 15px",
                      borderRadius: 10,
                      border: active ? "1.5px solid #2563eb" : `1px solid ${border}`,
                      background: active ? "#2563eb" : surfaceBg,
                      color: active ? "#fff" : text,
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {state.showNewAveModal && canEdit && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 40,
          }}
        >
          <form
            onSubmit={handleCreateAve}
            style={{
              width: "min(520px, 100%)",
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: 16,
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 16 }}>Registrar Nueva Ave</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
              <label style={{ fontSize: 12, color: muted }}>
                Placa
                <input
                  required
                  value={newAveForm.placa}
                  onChange={(e) => setNewAveForm((p) => ({ ...p, placa: e.target.value }))}
                  placeholder="Ej. 705"
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Nombre
                <input
                  value={newAveForm.nombre}
                  onChange={(e) => setNewAveForm((p) => ({ ...p, nombre: e.target.value }))}
                  placeholder="Ej. Tormenta"
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Sexo
                <select
                  value={newAveForm.sexo}
                  onChange={(e) => setNewAveForm((p) => ({ ...p, sexo: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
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
                  value={newAveForm.plumaje}
                  onChange={(e) => setNewAveForm((p) => ({ ...p, plumaje: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                >
                  <option value="Giro">Giro</option>
                  <option value="Gallino">Gallino</option>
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
                  value={newAveForm.estado}
                  onChange={(e) => setNewAveForm((p) => ({ ...p, estado: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                >
                  {ESTADOS_AVE.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Galpón
                <select
                  value={newAveForm.galpon}
                  onChange={(e) => setNewAveForm((p) => ({ ...p, galpon: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                >
                  <option value="Galpón A">Galpón A</option>
                  <option value="Galpón B">Galpón B</option>
                  <option value="Galpón C">Galpón C</option>
                  <option value="Galpón D">Galpón D</option>
                </select>
              </label>
              <label style={{ fontSize: 12, color: muted, gridColumn: "1 / -1" }}>
                Foto del ejemplar (archivo o URL)
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4, alignItems: "center" }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          setNewAveForm((p) => ({ ...p, fotoUrl: reader.result }));
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    style={{ fontSize: 12 }}
                  />
                  <input
                    value={newAveForm.fotoUrl}
                    onChange={(e) => setNewAveForm((p) => ({ ...p, fotoUrl: e.target.value }))}
                    placeholder="O pega URL / ruta de imagen..."
                    style={{ flex: 1, minWidth: 180, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                  />
                </div>
              </label>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, showNewAveModal: false }))}
                style={{ minHeight: 40, padding: "8px 14px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontWeight: 700, cursor: "pointer" }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ minHeight: 40, padding: "8px 16px", borderRadius: 9, border: "none", background: "#2563eb", color: "#fff", fontWeight: 800, cursor: "pointer" }}
              >
                Guardar ave
              </button>
            </div>
          </form>
        </div>
      )}

      {state.showPeleaModal && canEdit && activeAve && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 40,
          }}
        >
          <form
            onSubmit={handleCreatePelea}
            style={{
              width: "min(480px, 100%)",
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: 16,
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 16 }}>Registrar Pelea — #{activeAve.placa} {activeAve.nombre}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
              <label style={{ fontSize: 12, color: muted }}>
                Resultado
                <select
                  value={newPeleaForm.resultado}
                  onChange={(e) => setNewPeleaForm((p) => ({ ...p, resultado: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                >
                  <option value="Ganó">Ganó</option>
                  <option value="Perdió">Perdió</option>
                  <option value="Tabla">Tabla</option>
                  <option value="Nula">Nula</option>
                </select>
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Oponente
                <input
                  required
                  value={newPeleaForm.oponente}
                  onChange={(e) => setNewPeleaForm((p) => ({ ...p, oponente: e.target.value }))}
                  placeholder="Ej. Centella #88"
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Coliseo
                <input
                  value={newPeleaForm.coliseo}
                  onChange={(e) => setNewPeleaForm((p) => ({ ...p, coliseo: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Torneo
                <input
                  value={newPeleaForm.torneo}
                  onChange={(e) => setNewPeleaForm((p) => ({ ...p, torneo: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Tiempo
                <input
                  value={newPeleaForm.tiempo}
                  onChange={(e) => setNewPeleaForm((p) => ({ ...p, tiempo: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
              </label>
              <label style={{ fontSize: 12, color: muted }}>
                Monto (opcional)
                <input
                  value={newPeleaForm.apuesta}
                  onChange={(e) => setNewPeleaForm((p) => ({ ...p, apuesta: e.target.value }))}
                  placeholder="Ej. $300"
                  style={{ width: "100%", marginTop: 4, minHeight: 40, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
              </label>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, showPeleaModal: false }))}
                style={{ minHeight: 40, padding: "8px 14px", borderRadius: 9, border: `1px solid ${border}`, background: surfaceBg, color: text, fontWeight: 700, cursor: "pointer" }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ minHeight: 40, padding: "8px 16px", borderRadius: 9, border: "none", background: "#16a34a", color: "#fff", fontWeight: 800, cursor: "pointer" }}
              >
                Guardar pelea
              </button>
            </div>
          </form>
        </div>
      )}

      <BottomNavBar
        tab={state.tab}
        onSelectTab={(nextTab) => setState((s) => ({ ...s, tab: nextTab }))}
        activeAve={activeAve}
        isDark={isDark}
        border={border}
        muted={muted}
        text={text}
      />
    </div>
  );
}
