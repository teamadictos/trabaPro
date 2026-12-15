import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "trabapro_prototipo_v8";
const LOGO_SRC = `${import.meta.env.BASE_URL}logo.png`;

const ESTADOS_AVE = [
  { value: "Activo", label: "Activo", color: "#16a34a" },
  { value: "Entrenamiento", label: "Entrenamiento", color: "#2563eb" },
  { value: "Cría", label: "Cría", color: "#8b5cf6" },
  { value: "Vendido", label: "Vendido", color: "#d97706" },
  { value: "Donado", label: "Donado", color: "#0d9488" },
  { value: "Fallecido", label: "Fallecido", color: "#ef4444" },
];

function getEstadoMeta(estado) {
  const raw = String(estado || "").trim();
  const clean = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const found = ESTADOS_AVE.find((item) => {
    const itemNorm = item.value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return itemNorm === clean;
  });

  if (found) return found;
  if (clean === "cuido") {
    return { value: "Entrenamiento", label: "Entrenamiento", color: "#2563eb" };
  }
  if (clean === "reproductor") {
    return { value: "Cría", label: "Cría", color: "#8b5cf6" };
  }
  if (clean === "descanso" || clean === "gano" || clean === "ganó") {
    return { value: "Activo", label: "Activo", color: "#16a34a" };
  }
  return {
    value: raw || "Activo",
    label: raw || "Activo",
    color: "#64748b",
  };
}

function isEstadoEntrenamiento(estado) {
  const clean = String(estado || "").trim().toLowerCase();
  return clean === "entrenamiento" || clean === "cuido";
}

function isEstadoCria(estado) {
  const clean = String(estado || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return clean === "cria" || clean === "reproductor";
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
        border: `1px solid ${border || "#233047"}`,
        background: surfaceBg || "transparent",
        color: text || "inherit",
        fontSize: 12,
        fontWeight: 700,
        lineHeight: 1.2,
        fontVariantNumeric: "tabular-nums",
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
    <rect width="120" height="120" rx="20" fill="#0b1120"/>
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

const INITIAL_DATA = {
  online: true,
  trabaNombre: "Traba La Fortaleza",
  usuarioNombre: "Joel Reyes",
  role: "administrador",
  accessCodeInput: "",
  activeRoleLabel: "Administrador (Dueño)",
  tab: "inicio",
  theme: "dark",
  search: "",
  searchScope: "TODOS",
  sortBy: "PLACA",
  alertaPesoOnly: false,
  sinGenealogiaOnly: false,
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
      estado: "Entrenamiento",
      galpon: "Galpón A",
      marcaje: 8,
      anio: 2025,
      castador: "Don Tomás",
      padreId: "109",
      madreId: "204",
      fotoUrl: "/aves/641.png",
      pesos: [
        { fecha: "02 Dic", lb: 4, oz: 2, dec: 0, nota: "Entrada a entrenamiento" },
        { fecha: "05 Dic", lb: 4, oz: 1, dec: 5, nota: "Trabajo suave" },
        { fecha: "08 Dic", lb: 4, oz: 1, dec: 0, nota: "Tope 1" },
        { fecha: "10 Dic", lb: 4, oz: 0, dec: 8, nota: "Peso estable" },
      ],
      trabajos: [
        { fecha: "10 Dic", tipo: "Entrenamiento", detalle: "Sol 20m + caminadora + vitamina B12" },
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
      estado: "Activo",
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
        { autor: "Carlos (Entrenamiento)", hora: "06:40 AM", texto: "Hoy marcó 1.2 oz menos que en el primer control." },
      ],
    },
    {
      id: "528",
      placa: "528",
      nombre: "Giro Real",
      plumaje: "Giro",
      sexo: "Gallo",
      estado: "Activo",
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
      estado: "Cría",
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
  if (!p) return 0;
  return (Number(p.lb) || 0) * 16 + (Number(p.oz) || 0) + (Number(p.dec) || 0) / 10;
}

function hasWeightAlert(ave) {
  if (!ave?.pesos || ave.pesos.length < 2) return false;
  const prevP = ave.pesos[ave.pesos.length - 2];
  const currP = ave.pesos[ave.pesos.length - 1];
  return Math.abs(totalOz(currP) - totalOz(prevP)) >= 1;
}

function formatPeso(p) {
  if (!p) return "—";
  return `${p.lb} lb ${p.oz} oz ${p.dec}`;
}

function parseMontoNumber(val) {
  if (!val) return 0;
  const cleaned = String(val).replace(/[^0-9.,-]/g, "").trim();
  if (!cleaned) return 0;
  if (cleaned.includes(",") && cleaned.includes(".")) {
    const lastComma = cleaned.lastIndexOf(",");
    const lastDot = cleaned.lastIndexOf(".");
    const normalized = lastComma > lastDot
      ? cleaned.replace(/\./g, "").replace(",", ".")
      : cleaned.replace(/,/g, "");
    const num = Number(normalized);
    return Number.isFinite(num) ? num : 0;
  }
  if (cleaned.includes(",")) {
    const parts = cleaned.split(",");
    if (parts.length === 2 && parts[1].length <= 2) {
      const num = Number(parts.join("."));
      return Number.isFinite(num) ? num : 0;
    }
    const num = Number(cleaned.replace(/,/g, ""));
    return Number.isFinite(num) ? num : 0;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function formatMoneyTotal(amount) {
  return "$" + amount.toLocaleString("en-US", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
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

function getSiblingsAndChildren(targetAve, allAves = []) {
  if (!targetAve) return { fullSiblings: [], halfSiblings: [], children: [] };
  const fullSiblings = [];
  const halfSiblings = [];
  const children = [];

  for (const candidate of allAves) {
    if (candidate.id === targetAve.id) continue;

    if (candidate.padreId === targetAve.id || candidate.madreId === targetAve.id) {
      children.push(candidate);
    }

    const sameSire = Boolean(targetAve.padreId && candidate.padreId && candidate.padreId === targetAve.padreId);
    const sameDam = Boolean(targetAve.madreId && candidate.madreId && candidate.madreId === targetAve.madreId);

    if (sameSire && sameDam) {
      fullSiblings.push(candidate);
    } else if (sameSire || sameDam) {
      halfSiblings.push(candidate);
    }
  }

  return { fullSiblings, halfSiblings, children };
}

function AncestorSelectorField({
  label,
  value,
  onChange,
  candidates,
  placeholder,
  border,
  cardBg,
  bg,
  text,
  muted,
  disabled = false,
}) {
  const matchedInPlantel = candidates.some((c) => c.id === value);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5, opacity: disabled ? 0.65 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <label style={{ fontSize: 11, fontWeight: 800, color: muted }}>{label}</label>
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            style={{
              border: "none",
              background: "transparent",
              color: "#ef4444",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              padding: 0,
            }}
          >
            Quitar
          </button>
        )}
      </div>
      <select
        disabled={disabled}
        value={matchedInPlantel ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
          padding: "7px 9px",
          borderRadius: 8,
          border: `1px solid ${border}`,
          background: cardBg,
          color: text,
          fontSize: 12,
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        <option value="">— Sin registro / Externo —</option>
        {candidates.map((cand) => (
          <option key={cand.id} value={cand.id}>
            #{cand.placa} · {cand.nombre} ({cand.plumaje})
          </option>
        ))}
      </select>
      <input
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          padding: "6px 9px",
          borderRadius: 8,
          border: `1px solid ${border}`,
          background: cardBg,
          color: text,
          fontSize: 11.5,
        }}
      />
    </div>
  );
}

function PedigreeNodeCard({
  roleLabel,
  ave,
  aveIdFallback,
  avesMap,
  isCenter = false,
  isCommonAncestor = false,
  border,
  cardBg,
  bg,
  text,
  muted,
  onFocusAve,
  onOpenFicha,
}) {
  const resolvedAve = ave || (aveIdFallback ? avesMap.get(aveIdFallback) : null);
  const roleLower = roleLabel.toLowerCase();
  const isFemaleRole =
    roleLower.includes("madre") || roleLower.includes("abuela");
  const isMaleRole =
    roleLower.includes("padre") || roleLower.includes("abuelo");

  const useParentColor = !isCenter && (isFemaleRole || isMaleRole);
  const placaValue = resolvedAve?.placa || aveIdFallback || "";

  const boxBackground = isCenter
    ? "rgba(37, 99, 235, 0.14)"
    : useParentColor
    ? isFemaleRole
      ? "#fbcfe8"
      : "#bae6fd"
    : cardBg;

  const boxBorder = isCommonAncestor
    ? "2px solid #d97706"
    : isCenter
    ? "1.5px solid #2563eb"
    : useParentColor
    ? `2px solid ${isFemaleRole ? "#db2777" : "#0284c7"}`
    : `1px solid ${border}`;

  const boxTextColor = useParentColor
    ? isFemaleRole
      ? "#500724"
      : "#082f49"
    : text;

  const labelColor = isCenter
    ? "#3b82f6"
    : useParentColor
    ? isFemaleRole
      ? "#831843"
      : "#0369a1"
    : muted;

  const canClick = Boolean(resolvedAve);

  return (
    <div
      onClick={() => resolvedAve && onFocusAve?.(resolvedAve.id)}
      style={{
        background: boxBackground,
        border: boxBorder,
        color: boxTextColor,
        borderRadius: 14,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        cursor: canClick ? "pointer" : "default",
        minWidth: 0,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 10.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em", color: labelColor }}>
          {roleLabel}
        </span>
        {isCommonAncestor && (
          <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 999, background: "#f59e0b", color: "#090d16" }}>
            Linaje común
          </span>
        )}
      </div>

      {useParentColor ? (
        <div style={{ padding: "6px 4px", textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontWeight: 900, fontSize: 16 }}>
            {placaValue ? `#${placaValue}` : "Sin registro"}
          </div>
          {resolvedAve && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenFicha?.(resolvedAve.id);
              }}
              style={{
                alignSelf: "center",
                minHeight: 34,
                padding: "5px 11px",
                borderRadius: 8,
                border: `1px solid ${isFemaleRole ? "#db2777" : "#0284c7"}`,
                background: "rgba(255, 255, 255, 0.72)",
                color: boxTextColor,
                fontSize: 11.5,
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Ver ficha
            </button>
          )}
        </div>
      ) : resolvedAve ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img
            src={getBirdImageSrc(resolvedAve)}
            alt={resolvedAve.nombre}
            onError={(e) => {
              e.currentTarget.src = makeBirdSvgDataUrl(resolvedAve.plumaje, resolvedAve.sexo);
            }}
            style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover", border: `1px solid ${border}`, background: bg, flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              #{resolvedAve.placa} · {resolvedAve.nombre}
            </div>
            <div style={{ fontSize: 11.5, color: muted }}>
              {resolvedAve.plumaje} · {getRecordSummary(resolvedAve.peleas).textoCorto}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ padding: "8px 4px", fontSize: 12, color: muted, textAlign: "center" }}>
          Sin registro
        </div>
      )}
    </div>
  );
}

function ArbolGenealogicoInteractivo({
  rootAve,
  aves,
  avesMap,
  consanguinidad,
  canEdit = true,
  onUpdateParentesco,
  onToggleChildLink,
  border,
  cardBg,
  bg,
  text,
  muted,
  onSelectFicha,
}) {
  const [focusedId, setFocusedId] = useState(rootAve?.id || "");
  const [compareTargetId, setCompareTargetId] = useState("");
  const [isEditingLineage, setIsEditingLineage] = useState(false);
  const [lineageDraft, setLineageDraft] = useState({
    padreId: "",
    madreId: "",
    abueloPaternoId: "",
    abuelaPaternaId: "",
    abueloMaternoId: "",
    abuelaMaternaId: "",
  });
  const [childToLinkId, setChildToLinkId] = useState("");

  useEffect(() => {
    setFocusedId(rootAve?.id || "");
    setIsEditingLineage(false);
  }, [rootAve?.id]);

  const currentAve = avesMap.get(focusedId) || rootAve;

  function buildDraftFromAve(targetAve) {
    const pObj = targetAve?.padreId ? avesMap.get(targetAve.padreId) : null;
    const mObj = targetAve?.madreId ? avesMap.get(targetAve.madreId) : null;
    return {
      padreId: targetAve?.padreId || "",
      madreId: targetAve?.madreId || "",
      abueloPaternoId: pObj?.padreId || "",
      abuelaPaternaId: pObj?.madreId || "",
      abueloMaternoId: mObj?.padreId || "",
      abuelaMaternaId: mObj?.madreId || "",
    };
  }

  useEffect(() => {
    if (currentAve) {
      setLineageDraft(buildDraftFromAve(currentAve));
      setChildToLinkId("");
    }
  }, [currentAve?.id, currentAve?.padreId, currentAve?.madreId, avesMap]);

  if (!currentAve) return null;

  const padre = currentAve.padreId ? avesMap.get(currentAve.padreId) : null;
  const madre = currentAve.madreId ? avesMap.get(currentAve.madreId) : null;

  const abueloPaterno = padre?.padreId ? avesMap.get(padre.padreId) : null;
  const abuelaPaterna = padre?.madreId ? avesMap.get(padre.madreId) : null;
  const abueloMaterno = madre?.padreId ? avesMap.get(madre.padreId) : null;
  const abuelaMaterna = madre?.madreId ? avesMap.get(madre.madreId) : null;

  const currentCons =
    currentAve.id === rootAve?.id
      ? consanguinidad
      : calculateConsanguinidad(currentAve, avesMap);

  const commonIds = new Set((currentCons?.commonAncestors || []).map((a) => a.id));
  const { fullSiblings, halfSiblings, children } = getSiblingsAndChildren(currentAve, aves);

  const compareAve = compareTargetId ? avesMap.get(compareTargetId) : null;
  const compareCons = compareAve
    ? calculateConsanguinidad({ id: "cmp", padreId: currentAve.id, madreId: compareAve.id }, avesMap)
    : null;

  const maleCandidates = aves.filter(
    (a) => a.id !== currentAve.id && (a.sexo === "Gallo" || a.sexo === "Pollo")
  );
  const femaleCandidates = aves.filter(
    (a) => a.id !== currentAve.id && (a.sexo === "Gallina" || a.sexo === "Polla")
  );
  const childCandidates = aves.filter(
    (a) =>
      a.id !== currentAve.id &&
      a.padreId !== currentAve.id &&
      a.madreId !== currentAve.id
  );

  const draftPadreObj = lineageDraft.padreId ? avesMap.get(lineageDraft.padreId.trim()) : null;
  const draftMadreObj = lineageDraft.madreId ? avesMap.get(lineageDraft.madreId.trim()) : null;

  function handleSaveLineage(e) {
    e.preventDefault();
    if (!canEdit || !onUpdateParentesco) return;
    onUpdateParentesco(currentAve.id, {
      padreId: lineageDraft.padreId.trim(),
      madreId: lineageDraft.madreId.trim(),
      abueloPaternoId: lineageDraft.abueloPaternoId.trim(),
      abuelaPaternaId: lineageDraft.abuelaPaternaId.trim(),
      abueloMaternoId: lineageDraft.abueloMaternoId.trim(),
      abuelaMaternaId: lineageDraft.abuelaMaternaId.trim(),
    });
    setIsEditingLineage(false);
  }

  return (
    <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Árbol Genealógico y Parentesco</div>
          <div style={{ fontSize: 12, color: muted }}>
            Toca cualquier ancestro para centrar el linaje · Consanguinidad: <strong>{currentCons?.pct ?? 0}%</strong>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setLineageDraft(buildDraftFromAve(currentAve));
                setIsEditingLineage((v) => !v);
              }}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                border: `1px solid ${isEditingLineage ? "#2563eb" : border}`,
                background: isEditingLineage ? "#2563eb" : bg,
                color: isEditingLineage ? "#fff" : text,
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {isEditingLineage ? "Cerrar edición" : "Editar parentesco"}
            </button>
          )}
          {currentAve.id !== rootAve?.id && (
            <button
              type="button"
              onClick={() => setFocusedId(rootAve.id)}
              style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
            >
              Volver a #{rootAve.placa}
            </button>
          )}
        </div>
      </div>

      {isEditingLineage && canEdit && (
        <form
          onSubmit={handleSaveLineage}
          style={{
            padding: 14,
            borderRadius: 12,
            background: bg,
            border: "1px solid #2563eb",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <strong style={{ fontSize: 13.5 }}>
              Editar linaje de #{currentAve.placa} · {currentAve.nombre}
            </strong>
            <span style={{ fontSize: 11.5, color: muted }}>
              Elige del plantel o escribe ID/placa externo para padres y abuelos
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
            <AncestorSelectorField
              label="PADRE (SEMENTAL)"
              value={lineageDraft.padreId}
              onChange={(val) => setLineageDraft((p) => ({ ...p, padreId: val }))}
              candidates={maleCandidates}
              placeholder="ID o placa del padre (ej. 109)"
              border={border}
              cardBg={cardBg}
              bg={bg}
              text={text}
              muted={muted}
            />

            <AncestorSelectorField
              label="MADRE (GALLINA)"
              value={lineageDraft.madreId}
              onChange={(val) => setLineageDraft((p) => ({ ...p, madreId: val }))}
              candidates={femaleCandidates}
              placeholder="ID o placa de la madre (ej. 204)"
              border={border}
              cardBg={cardBg}
              bg={bg}
              text={text}
              muted={muted}
            />
          </div>

          <div style={{ borderTop: `1px solid ${border}`, paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, color: muted }}>
                ABUELOS PATERNOS Y MATERNOS
              </span>
              {(!draftPadreObj || !draftMadreObj) && (
                <span style={{ fontSize: 11, color: "#d97706" }}>
                  {!draftPadreObj && !draftMadreObj
                    ? "Asigna Padre y Madre del plantel para guardar sus abuelos."
                    : !draftPadreObj
                    ? "Asigna un Padre del plantel para guardar Abuelo/Abuela Paternos."
                    : "Asigna una Madre del plantel para guardar Abuelo/Abuela Maternos."}
                </span>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 10 }}>
              <AncestorSelectorField
                label="ABUELO PATERNO"
                value={lineageDraft.abueloPaternoId}
                onChange={(val) => setLineageDraft((p) => ({ ...p, abueloPaternoId: val }))}
                candidates={maleCandidates}
                placeholder="ID/placa abuelo paterno"
                border={border}
                cardBg={cardBg}
                bg={bg}
                text={text}
                muted={muted}
                disabled={!draftPadreObj}
              />

              <AncestorSelectorField
                label="ABUELA PATERNA"
                value={lineageDraft.abuelaPaternaId}
                onChange={(val) => setLineageDraft((p) => ({ ...p, abuelaPaternaId: val }))}
                candidates={femaleCandidates}
                placeholder="ID/placa abuela paterna"
                border={border}
                cardBg={cardBg}
                bg={bg}
                text={text}
                muted={muted}
                disabled={!draftPadreObj}
              />

              <AncestorSelectorField
                label="ABUELO MATERNO"
                value={lineageDraft.abueloMaternoId}
                onChange={(val) => setLineageDraft((p) => ({ ...p, abueloMaternoId: val }))}
                candidates={maleCandidates}
                placeholder="ID/placa abuelo materno"
                border={border}
                cardBg={cardBg}
                bg={bg}
                text={text}
                muted={muted}
                disabled={!draftMadreObj}
              />

              <AncestorSelectorField
                label="ABUELA MATERNA"
                value={lineageDraft.abuelaMaternaId}
                onChange={(val) => setLineageDraft((p) => ({ ...p, abuelaMaternaId: val }))}
                candidates={femaleCandidates}
                placeholder="ID/placa abuela materna"
                border={border}
                cardBg={cardBg}
                bg={bg}
                text={text}
                muted={muted}
                disabled={!draftMadreObj}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              onClick={() => setIsEditingLineage(false)}
              style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 700, fontSize: 12, cursor: "pointer" }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#16a34a", color: "#fff", fontWeight: 800, fontSize: 12, cursor: "pointer" }}
            >
              Guardar parentesco
            </button>
          </div>
        </form>
      )}

      {/* Rama de Padres */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
        <PedigreeNodeCard
          roleLabel="Padre"
          ave={padre}
          aveIdFallback={currentAve.padreId}
          avesMap={avesMap}
          isCommonAncestor={commonIds.has(currentAve.padreId)}
          border={border}
          cardBg={cardBg}
          bg={bg}
          text={text}
          muted={muted}
          onFocusAve={setFocusedId}
          onOpenFicha={onSelectFicha}
        />
        <PedigreeNodeCard
          roleLabel="Madre"
          ave={madre}
          aveIdFallback={currentAve.madreId}
          avesMap={avesMap}
          isCommonAncestor={commonIds.has(currentAve.madreId)}
          border={border}
          cardBg={cardBg}
          bg={bg}
          text={text}
          muted={muted}
          onFocusAve={setFocusedId}
          onOpenFicha={onSelectFicha}
        />
      </div>

      {/* Abuelos agrupados por Rama Paterna y Rama Materna */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        <div style={{ padding: 10, borderRadius: 12, background: bg, border: `1px solid ${border}`, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Rama Paterna · Abuelos
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <PedigreeNodeCard
              roleLabel="Abuelo Paterno"
              ave={abueloPaterno}
              aveIdFallback={padre?.padreId}
              avesMap={avesMap}
              isCommonAncestor={commonIds.has(padre?.padreId)}
              border={border}
              cardBg={cardBg}
              bg={bg}
              text={text}
              muted={muted}
              onFocusAve={setFocusedId}
              onOpenFicha={onSelectFicha}
            />
            <PedigreeNodeCard
              roleLabel="Abuela Paterna"
              ave={abuelaPaterna}
              aveIdFallback={padre?.madreId}
              avesMap={avesMap}
              isCommonAncestor={commonIds.has(padre?.madreId)}
              border={border}
              cardBg={cardBg}
              bg={bg}
              text={text}
              muted={muted}
              onFocusAve={setFocusedId}
              onOpenFicha={onSelectFicha}
            />
          </div>
        </div>

        <div style={{ padding: 10, borderRadius: 12, background: bg, border: `1px solid ${border}`, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Rama Materna · Abuelos
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <PedigreeNodeCard
              roleLabel="Abuelo Materno"
              ave={abueloMaterno}
              aveIdFallback={madre?.padreId}
              avesMap={avesMap}
              isCommonAncestor={commonIds.has(madre?.padreId)}
              border={border}
              cardBg={cardBg}
              bg={bg}
              text={text}
              muted={muted}
              onFocusAve={setFocusedId}
              onOpenFicha={onSelectFicha}
            />
            <PedigreeNodeCard
              roleLabel="Abuela Materna"
              ave={abuelaMaterna}
              aveIdFallback={madre?.madreId}
              avesMap={avesMap}
              isCommonAncestor={commonIds.has(madre?.madreId)}
              border={border}
              cardBg={cardBg}
              bg={bg}
              text={text}
              muted={muted}
              onFocusAve={setFocusedId}
              onOpenFicha={onSelectFicha}
            />
          </div>
        </div>
      </div>

      <PedigreeNodeCard roleLabel="Ave Seleccionada" ave={currentAve} avesMap={avesMap} isCenter border={border} cardBg={bg} bg={cardBg} text={text} muted={muted} onOpenFicha={onSelectFicha} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
        <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}` }}>
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 6 }}>Hermanos ({fullSiblings.length + halfSiblings.length})</div>
          {fullSiblings.length === 0 && halfSiblings.length === 0 ? (
            <div style={{ fontSize: 12, color: muted }}>Sin hermanos registrados en el plantel.</div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {fullSiblings.map((h) => (
                <button key={h.id} type="button" onClick={() => onSelectFicha(h.id)} style={{ padding: "5px 9px", borderRadius: 8, border: "1px solid #3b82f6", background: cardBg, color: text, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                  #{h.placa} {h.nombre} (Entero)
                </button>
              ))}
              {halfSiblings.map((h) => (
                <button key={h.id} type="button" onClick={() => onSelectFicha(h.id)} style={{ padding: "5px 9px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                  #{h.placa} {h.nombre} (Medio)
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}`, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontWeight: 800, fontSize: 13 }}>Descendencia / Hijos ({children.length})</div>
          {children.length === 0 ? (
            <div style={{ fontSize: 12, color: muted }}>Sin crías registradas aún.</div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {children.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "3px 6px 3px 9px",
                    borderRadius: 8,
                    border: `1px solid ${border}`,
                    background: cardBg,
                    fontSize: 12,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFicha(c.id)}
                    style={{ border: "none", background: "transparent", color: text, fontWeight: 700, fontSize: 12, cursor: "pointer", padding: 0 }}
                  >
                    #{c.placa} {c.nombre}
                  </button>
                  {isEditingLineage && canEdit && onToggleChildLink && (
                    <button
                      type="button"
                      title="Desvincular hijo"
                      onClick={() => onToggleChildLink(currentAve.id, c.id, "unlink")}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#ef4444",
                        fontWeight: 800,
                        fontSize: 12,
                        cursor: "pointer",
                        padding: "0 3px",
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {isEditingLineage && canEdit && onToggleChildLink && childCandidates.length > 0 && (
            <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
              <select
                value={childToLinkId}
                onChange={(e) => setChildToLinkId(e.target.value)}
                style={{ flex: 1, minWidth: 0, padding: "6px 8px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 11.5 }}
              >
                <option value="">Vincular hijo/a...</option>
                {childCandidates.map((cand) => (
                  <option key={cand.id} value={cand.id}>
                    #{cand.placa} · {cand.nombre} ({cand.sexo})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!childToLinkId}
                onClick={() => {
                  if (!childToLinkId) return;
                  onToggleChildLink(currentAve.id, childToLinkId, "link");
                  setChildToLinkId("");
                }}
                style={{
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: "none",
                  background: childToLinkId ? "#2563eb" : border,
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 11.5,
                  cursor: childToLinkId ? "pointer" : "not-allowed",
                }}
              >
                + Hijo
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}`, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: muted, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span>Comparar parentesco con:</span>
          <select
            value={compareTargetId}
            onChange={(e) => setCompareTargetId(e.target.value)}
            style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12 }}
          >
            <option value="">Seleccionar ave...</option>
            {aves
              .filter((a) => a.id !== currentAve.id)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.placa} · {a.nombre} ({a.sexo})
                </option>
              ))}
          </select>
        </label>

        {compareAve && compareCons && (
          <div style={{ fontSize: 12 }}>
            Cruce hipotético con <strong>#{compareAve.placa}</strong>: consanguinidad <strong>{compareCons.pct}%</strong>
            {compareCons.commonAncestors.length > 0 && (
              <span> · Ancestros en común: <strong>{compareCons.commonAncestors.map((x) => `#${x.id}`).join(", ")}</strong></span>
            )}
          </div>
        )}
      </div>
    </div>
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
      }}
    >
      {showFichaChip && (
        <button
          type="button"
          onClick={() => onSelectTab("ficha")}
          style={{
            pointerEvents: "auto",
            padding: "5px 12px",
            borderRadius: 999,
            border: "1px solid rgba(59, 130, 246, 0.45)",
            background: isDark ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.96)",
            color: text,
            fontSize: 11.5,
            fontWeight: 700,
            boxShadow: "0 6px 18px rgba(0, 0, 0, 0.22)",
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
          background: isDark ? "rgba(17, 24, 39, 0.94)" : "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: `1px solid ${border}`,
          borderRadius: 20,
          boxShadow: isDark
            ? "0 12px 32px rgba(0, 0, 0, 0.55)"
            : "0 10px 25px rgba(15, 23, 42, 0.12)",
          padding: "5px 6px",
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 4,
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
                minHeight: 50,
                padding: "7px 4px",
                borderRadius: 14,
                border: active ? "1px solid rgba(59, 130, 246, 0.35)" : "1px solid transparent",
                background: active
                  ? isDark
                    ? "rgba(59, 130, 246, 0.2)"
                    : "rgba(37, 99, 235, 0.12)"
                  : "transparent",
                color: active ? (isDark ? "#60a5fa" : "#2563eb") : muted,
                fontWeight: active ? 800 : 600,
                fontSize: 11,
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
                  width: active ? 16 : 0,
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

export default function TrabaPro() {
  const [state, setState] = useState(() => {
    const cleanDefault = {
      ...INITIAL_DATA,
      tab: "inicio",
      search: "",
      searchScope: "TODOS",
      sortBy: "PLACA",
      alertaPesoOnly: false,
      sinGenealogiaOnly: false,
      keypadOpen: false,
      sexoFilter: "TODOS",
      estadoFilter: "TODOS",
      galponFilter: "TODOS",
      marcajeFilter: "TODOS",
      yearFilter: "TODOS",
      castadorFilter: "TODOS",
      torneoFilter: "TODOS",
      selectedIds: [],
    };
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...cleanDefault,
          ...parsed,
          trabaNombre: parsed.trabaNombre || cleanDefault.trabaNombre,
          usuarioNombre: parsed.usuarioNombre || cleanDefault.usuarioNombre,
          tab: "inicio",
        };
      }
    } catch {}
    return cleanDefault;
  });

  const searchInputRef = useRef(null);
  const [showAdvancedUx, setShowAdvancedUx] = useState(false);
  const [showMoreInventoryFilters, setShowMoreInventoryFilters] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [identityDraft, setIdentityDraft] = useState({
    trabaNombre: "",
    usuarioNombre: "",
  });
  const [showMontosDashboard, setShowMontosDashboard] = useState(true);

  const [newAve, setNewAve] = useState({
    placa: "",
    colorPlaca: "",
    nombre: "",
    sexo: "Macho",
    categoriaSexo: "Gallo",
    fechaNac: "",
    sinMarca: false,
    marcaFisica: "",
    plumaje: "Gallino",
    cresta: "Tusa",
    castador: "PROPIO",
    padreId: "",
    madreId: "",
    estado: "Activo",
    ubicacion: "Galpón A",
    coliseoMarcaje: "",
    tipoMarcaje: "",
    noPlacaMarcaje: "",
    marcaje: 8,
    anio: 2026,
    fotoUrl: "",
    incluirPeso: false,
    pesoManual: false,
    lb: 0,
    oz: 0,
    dec: 0,
    notas: "",
  });

  const [newPelea, setNewPelea] = useState({
    resultado: "Ganó",
    oponente: "",
    coliseo: "Coliseo Central",
    torneo: "Copa Diciembre",
    tiempo: "4m 00s",
    incluirMonto: false,
    apuesta: "",
    fecha: "13 Dic 2026",
    video: "",
    notas: "",
  });

  const [cuidoForm, setCuidoForm] = useState({
    lb: 4,
    oz: 0,
    dec: 0,
    notaPeso: "Control diario",
    tipoTrabajo: "Entrenamiento",
    detalleTrabajo: "Sol + ejercicio + agua fresca",
    chatMsg: "",
  });

  const [bulkGalpon, setBulkGalpon] = useState("Galpón B");
  const [bulkEstado, setBulkEstado] = useState("");

  const [isEditingAve, setIsEditingAve] = useState(false);
  const [editAveForm, setEditAveForm] = useState({
    placa: "",
    nombre: "",
    plumaje: "Gallino",
    sexo: "Gallo",
    estado: "Activo",
    galpon: "Galpón A",
    marcaje: 0,
    anio: 2025,
    castador: "Don Tomás",
    padreId: "",
    madreId: "",
    fotoUrl: "",
  });

  useEffect(() => {
    function onKeyDown(e) {
      const tag = e.target?.tagName?.toLowerCase();
      const isTyping = tag === "input" || tag === "textarea" || tag === "select";
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
        estado: getEstadoMeta(activeAve.estado).value,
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
  const canEditPlaca = state.role === "administrador";

  function handleUpdateParentesco(targetAveId, lineagePayload) {
    if (!canEdit || !targetAveId) return;
    const {
      padreId = "",
      madreId = "",
      abueloPaternoId = "",
      abuelaPaternaId = "",
      abueloMaternoId = "",
      abuelaMaternaId = "",
    } = lineagePayload || {};

    let cleanPadre = padreId === targetAveId ? "" : padreId;
    let cleanMadre = madreId === targetAveId ? "" : madreId;
    if (cleanPadre && cleanMadre && cleanPadre === cleanMadre) {
      cleanMadre = "";
    }

    let cleanAbPat = abueloPaternoId === cleanPadre ? "" : abueloPaternoId;
    let cleanAbMat = abuelaPaternaId === cleanPadre ? "" : abuelaPaternaId;
    if (cleanAbPat && cleanAbMat && cleanAbPat === cleanAbMat) {
      cleanAbMat = "";
    }

    let cleanAbMatPadre = abueloMaternoId === cleanMadre ? "" : abueloMaternoId;
    let cleanAbMatMadre = abuelaMaternaId === cleanMadre ? "" : abuelaMaternaId;
    if (cleanAbMatPadre && cleanAbMatMadre && cleanAbMatPadre === cleanAbMatMadre) {
      cleanAbMatMadre = "";
    }

    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => {
        if (a.id === targetAveId) {
          return {
            ...a,
            padreId: cleanPadre,
            madreId: cleanMadre,
          };
        }
        if (cleanPadre && a.id === cleanPadre) {
          return {
            ...a,
            padreId: cleanAbPat,
            madreId: cleanAbMat,
          };
        }
        if (cleanMadre && a.id === cleanMadre) {
          return {
            ...a,
            padreId: cleanAbMatPadre,
            madreId: cleanAbMatMadre,
          };
        }
        return a;
      }),
    }));
  }

  function handleToggleChildLink(parentAveId, childAveId, action) {
    if (!canEdit || !parentAveId || !childAveId) return;
    const parentObj = avesMap.get(parentAveId);
    const isFemaleParent =
      parentObj?.sexo === "Gallina" || parentObj?.sexo === "Polla";

    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => {
        if (a.id !== childAveId) return a;
        if (action === "link") {
          return isFemaleParent
            ? { ...a, madreId: parentAveId }
            : { ...a, padreId: parentAveId };
        }
        return {
          ...a,
          padreId: a.padreId === parentAveId ? "" : a.padreId,
          madreId: a.madreId === parentAveId ? "" : a.madreId,
        };
      }),
    }));
  }

  const dashboardReport = useMemo(() => {
    const totalAves = state.aves.length;
    const machos = state.aves.filter((a) => a.sexo === "Gallo" || a.sexo === "Pollo");
    const hembras = state.aves.filter((a) => a.sexo === "Gallina" || a.sexo === "Polla");
    const enEntrenamiento = state.aves.filter((a) => isEstadoEntrenamiento(a.estado));
    const crias = state.aves.filter((a) => isEstadoCria(a.estado));

    let v = 0, d = 0, t = 0, n = 0, totalMontos = 0;
    const alertasPeso = [];

    for (const ave of state.aves) {
      if (ave.pesos && ave.pesos.length >= 2) {
        const prevP = ave.pesos[ave.pesos.length - 2];
        const currP = ave.pesos[ave.pesos.length - 1];
        const diff = totalOz(currP) - totalOz(prevP);
        if (Math.abs(diff) >= 1) {
          alertasPeso.push({
            ave,
            diffOz: diff,
            ultimoPeso: formatPeso(currP),
          });
        }
      }

      for (const p of ave.peleas || []) {
        totalMontos += parseMontoNumber(p.apuesta);
        if (p.resultado === "Ganó") v += 1;
        else if (p.resultado === "Perdió") d += 1;
        else if (p.resultado === "Tabla") t += 1;
        else if (p.resultado === "Nula") n += 1;
      }
    }

    const promedio = v + d > 0 ? Math.round((v / (v + d)) * 1000) : 0;

    const estadoCountsMap = {};
    for (const meta of ESTADOS_AVE) {
      estadoCountsMap[meta.value] = 0;
    }
    for (const ave of state.aves) {
      const meta = getEstadoMeta(ave.estado);
      const key = meta.value || "Activo";
      estadoCountsMap[key] = (estadoCountsMap[key] || 0) + 1;
    }
    const porEstado = Object.entries(estadoCountsMap)
      .map(([estado, count]) => {
        const meta = getEstadoMeta(estado);
        return {
          estado: meta.value,
          label: meta.label,
          color: meta.color,
          count,
          pct: totalAves > 0 ? Math.round((count / totalAves) * 100) : 0,
        };
      })
      .sort((a, b) => b.count - a.count);

    const galponCountsMap = {};
    for (const ave of state.aves) {
      const key = ave.galpon || "Sin galpón";
      galponCountsMap[key] = (galponCountsMap[key] || 0) + 1;
    }
    const porGalpon = Object.entries(galponCountsMap)
      .map(([galpon, count]) => ({
        galpon,
        count,
        pct: totalAves > 0 ? Math.round((count / totalAves) * 100) : 0,
      }))
      .sort((a, b) => a.galpon.localeCompare(b.galpon));

    const topGallos = [...machos]
      .map((ave) => ({
        ave,
        rec: getRecordSummary(ave.peleas),
        ultimoPeso: ave.pesos?.[ave.pesos.length - 1] || null,
      }))
      .sort((a, b) => b.rec.v - a.rec.v || b.rec.promedio - a.rec.promedio)
      .slice(0, 4);

    return {
      totalAves,
      machosCount: machos.length,
      hembrasCount: hembras.length,
      enEntrenamientoCount: enEntrenamiento.length,
      criasCount: crias.length,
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

  const filteredAves = useMemo(() => {
    const q = state.search.trim().toLowerCase();
    const matched = state.aves.filter((ave) => {
      if (state.sexoFilter !== "TODOS" && ave.sexo !== state.sexoFilter) return false;
      if (state.estadoFilter !== "TODOS") {
        const aveMeta = getEstadoMeta(ave.estado);
        const filterMeta = getEstadoMeta(state.estadoFilter);
        if (aveMeta.value.toLowerCase() !== filterMeta.value.toLowerCase()) return false;
      }
      if (state.galponFilter !== "TODOS" && ave.galpon !== state.galponFilter) return false;
      if (state.marcajeFilter !== "TODOS" && String(ave.marcaje) !== String(state.marcajeFilter)) return false;
      if (state.yearFilter !== "TODOS" && String(ave.anio) !== String(state.yearFilter)) return false;
      if (state.castadorFilter !== "TODOS" && ave.castador !== state.castadorFilter) return false;
      if (state.alertaPesoOnly && !hasWeightAlert(ave)) return false;
      if (state.sinGenealogiaOnly && (ave.padreId || ave.madreId)) return false;

      if (!q) return true;
      if (q === "cuido" || q === "entrenamiento") return isEstadoEntrenamiento(ave.estado);
      if (q === "ganó" || q === "gano") return (ave.peleas || []).some((p) => p.resultado === "Ganó");
      const mMatch = q.match(/^marcados? (\d+)$/);
      if (mMatch) return String(ave.marcaje) === mMatch[1];

      const placaMatch =
        String(ave.placa || "").toLowerCase().includes(q) ||
        String(ave.noPlacaMarcaje || "").toLowerCase().includes(q);
      const nombreMatch = String(ave.nombre || "").toLowerCase().includes(q);
      const plumajeMarcaMatch =
        String(ave.plumaje || "").toLowerCase().includes(q) ||
        String(ave.marcaFisica || "").toLowerCase().includes(q) ||
        String(ave.cresta || "").toLowerCase().includes(q) ||
        String(ave.marcaje) === q;
      const galponCastadorMatch =
        String(ave.galpon || "").toLowerCase().includes(q) ||
        String(ave.castador || "").toLowerCase().includes(q) ||
        String(ave.estado || "").toLowerCase().includes(q) ||
        getEstadoMeta(ave.estado).label.toLowerCase().includes(q);
      const padreObj = ave.padreId ? avesMap.get(ave.padreId) : null;
      const madreObj = ave.madreId ? avesMap.get(ave.madreId) : null;
      const linajePeleaMatch =
        String(ave.padreId || "").toLowerCase().includes(q) ||
        String(ave.madreId || "").toLowerCase().includes(q) ||
        String(padreObj?.nombre || "").toLowerCase().includes(q) ||
        String(madreObj?.nombre || "").toLowerCase().includes(q) ||
        (ave.peleas || []).some(
          (p) =>
            String(p.oponente || "").toLowerCase().includes(q) ||
            String(p.coliseo || "").toLowerCase().includes(q) ||
            String(p.torneo || "").toLowerCase().includes(q)
        );

      if (state.searchScope === "PLACA_NOMBRE") return placaMatch || nombreMatch;
      if (state.searchScope === "PLUMAJE_MARCA") return plumajeMarcaMatch;
      if (state.searchScope === "GALPON_CASTADOR") return galponCastadorMatch;
      if (state.searchScope === "LINAJE_PELEA") return linajePeleaMatch;

      return placaMatch || nombreMatch || plumajeMarcaMatch || galponCastadorMatch || linajePeleaMatch;
    });

    return [...matched].sort((a, b) => {
      if (state.sortBy === "NOMBRE") {
        return String(a.nombre || "").localeCompare(String(b.nombre || ""), "es");
      }
      if (state.sortBy === "VICTORIAS") {
        const recA = getRecordSummary(a.peleas);
        const recB = getRecordSummary(b.peleas);
        return recB.v - recA.v || recB.promedio - recA.promedio;
      }
      if (state.sortBy === "PESO") {
        const ozA = totalOz(a.pesos?.[a.pesos.length - 1]);
        const ozB = totalOz(b.pesos?.[b.pesos.length - 1]);
        return ozB - ozA;
      }
      if (state.sortBy === "ANIO") {
        return (Number(b.anio) || 0) - (Number(a.anio) || 0);
      }
      const numA = Number(a.placa);
      const numB = Number(b.placa);
      if (Number.isFinite(numA) && Number.isFinite(numB)) return numA - numB;
      return String(a.placa || "").localeCompare(String(b.placa || ""), "es", { numeric: true });
    });
  }, [state, avesMap]);

  const hasActiveSearchOrFilters =
    Boolean(state.search.trim()) ||
    state.searchScope !== "TODOS" ||
    state.sortBy !== "PLACA" ||
    state.alertaPesoOnly ||
    state.sinGenealogiaOnly ||
    state.sexoFilter !== "TODOS" ||
    state.estadoFilter !== "TODOS" ||
    state.galponFilter !== "TODOS" ||
    state.marcajeFilter !== "TODOS" ||
    state.yearFilter !== "TODOS" ||
    state.castadorFilter !== "TODOS";

  const activeSecondaryFiltersCount = [
    state.marcajeFilter !== "TODOS",
    state.yearFilter !== "TODOS",
    state.castadorFilter !== "TODOS",
  ].filter(Boolean).length;

  function clearAllSearchFilters() {
    setState((s) => ({
      ...s,
      search: "",
      searchScope: "TODOS",
      sortBy: "PLACA",
      alertaPesoOnly: false,
      sinGenealogiaOnly: false,
      sexoFilter: "TODOS",
      estadoFilter: "TODOS",
      galponFilter: "TODOS",
      marcajeFilter: "TODOS",
      yearFilter: "TODOS",
      castadorFilter: "TODOS",
    }));
  }

  function renderBuscadorUX(inInicio = false) {
    const isQueryActive = Boolean(state.search.trim()) || hasActiveSearchOrFilters;
    const scopeLabels = {
      TODOS: "Todo",
      PLACA_NOMBRE: "Placa / Nombre",
      PLUMAJE_MARCA: "Plumaje / Marca",
      GALPON_CASTADOR: "Galpón / Castador",
      LINAJE_PELEA: "Linaje / Pelea",
    };

    return (
      <section
        aria-label="Buscador de ejemplares"
        style={{
          background: isDark
            ? "linear-gradient(180deg, rgba(21,30,50,0.96) 0%, rgba(17,24,39,0.96) 100%)"
            : "#ffffff",
          border: isQueryActive
            ? "1.5px solid rgba(59, 130, 246, 0.55)"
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
            <span style={{ fontWeight: 800, fontSize: 14.5 }}>Buscar ejemplar</span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: "3px 9px",
                borderRadius: 999,
                background: isDark ? "rgba(59, 130, 246, 0.16)" : "#eff6ff",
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
                minHeight: 34,
                padding: "5px 11px",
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
                  minHeight: 34,
                  padding: "5px 11px",
                  borderRadius: 9,
                  border: "1px solid rgba(239, 68, 68, 0.45)",
                  background: isDark ? "rgba(239, 68, 68, 0.14)" : "#fef2f2",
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
                minHeight: 42,
                padding: state.search ? "10px 38px 10px 13px" : "10px 13px",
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
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  border: "none",
                  background: isDark ? "#233047" : "#e2e8f0",
                  color: text,
                  fontWeight: 800,
                  fontSize: 14,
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
              minHeight: 42,
              padding: "10px 14px",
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
                minHeight: 42,
                padding: "10px 15px",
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
                style={{ width: "100%", marginTop: 4, minHeight: 38, padding: "7px 9px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12.5 }}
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
                style={{ width: "100%", marginTop: 4, minHeight: 38, padding: "7px 9px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12.5 }}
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
                minHeight: 34,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 11px",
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
                    minHeight: 32,
                    padding: "4px 10px",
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
                style={{ minHeight: 42, padding: "10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 700, fontSize: 15, cursor: "pointer" }}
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
                style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
              >
                Restablecer
              </button>
            </div>
          )
        )}
      </section>
    );
  }

  const globalStats = useMemo(() => {
    let v = 0, d = 0, t = 0, n = 0;
    for (const ave of state.aves) {
      for (const p of ave.peleas || []) {
        if (state.torneoFilter !== "TODOS" && p.torneo !== state.torneoFilter) continue;
        if (state.yearFilter !== "TODOS" && !String(p.fecha || "").includes(String(state.yearFilter))) continue;
        if (state.castadorFilter !== "TODOS" && ave.castador !== state.castadorFilter) continue;
        if (p.resultado === "Ganó") v += 1;
        else if (p.resultado === "Perdió") d += 1;
        else if (p.resultado === "Tabla") t += 1;
        else if (p.resultado === "Nula") n += 1;
      }
    }
    const promedio = v + d > 0 ? Math.round((v / (v + d)) * 1000) : 0;
    return { v, d, t, n, promedio };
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
      setState((s) => ({
        ...s,
        role: "cuido",
        usuarioNombre: s.usuarioNombre || "Carlos (Entrenamiento)",
        activeRoleLabel: "Entrenamiento (Código 482910)",
      }));
    } else if (clean === "915004") {
      setState((s) => ({
        ...s,
        role: "lectura",
        usuarioNombre: s.usuarioNombre || "Invitado",
        activeRoleLabel: "Solo lectura (Código 915004)",
      }));
    } else if (clean === "770123") {
      setState((s) => ({
        ...s,
        role: "personalizado",
        activeRoleLabel: "Personalizado (Código 770123)",
      }));
    } else {
      setState((s) => ({
        ...s,
        role: "administrador",
        activeRoleLabel: "Administrador (Dueño)",
      }));
    }
  }

  function handleSaveIdentity(e) {
    e.preventDefault();
    setState((s) => ({
      ...s,
      trabaNombre: identityDraft.trabaNombre.trim() || "TrabaPro",
      usuarioNombre: identityDraft.usuarioNombre.trim() || "Usuario",
    }));
    setEditingIdentity(false);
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
    const cleanPlaca = canEditPlaca
      ? (editAveForm.placa || activeAve.placa || activeAve.id).trim()
      : (activeAve.placa || activeAve.id).trim();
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
          estado: getEstadoMeta(editAveForm.estado).value,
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
    const normalizedSexo =
      newAve.sexo === "Hembra"
        ? (newAve.categoriaSexo === "Polla" ? "Polla" : "Gallina")
        : (newAve.categoriaSexo === "Pollo" ? "Pollo" : "Gallo");
    const parsedYear = newAve.fechaNac
      ? Number(String(newAve.fechaNac).slice(0, 4)) || Number(newAve.anio) || 2026
      : Number(newAve.anio) || 2026;

    const hasPeso =
      newAve.incluirPeso &&
      (Number(newAve.lb) > 0 || Number(newAve.oz) > 0 || Number(newAve.dec) > 0);

    const initialPesos = hasPeso
      ? [
          {
            fecha: "Hoy",
            lb: Number(newAve.lb) || 0,
            oz: Number(newAve.oz) || 0,
            dec: Number(newAve.dec) || 0,
            nota: newAve.notas.trim() || "Peso inicial",
          },
        ]
      : [];

    const created = {
      id,
      placa: id,
      colorPlaca: newAve.colorPlaca,
      nombre: newAve.nombre.trim() || `Ave #${id}`,
      plumaje: newAve.plumaje || "Gallino",
      cresta: newAve.cresta || "",
      sexo: normalizedSexo,
      fechaNac: newAve.fechaNac || "",
      sinMarca: Boolean(newAve.sinMarca),
      marcaFisica: newAve.sinMarca ? "" : newAve.marcaFisica.trim(),
      estado: getEstadoMeta(newAve.estado).value,
      galpon: newAve.ubicacion || "Galpón A",
      coliseoMarcaje: newAve.coliseoMarcaje || "",
      tipoMarcaje: newAve.tipoMarcaje || "",
      noPlacaMarcaje: newAve.noPlacaMarcaje.trim(),
      marcaje: Number(newAve.marcaje) || 0,
      anio: parsedYear,
      castador: newAve.castador || "PROPIO",
      padreId: newAve.padreId || "",
      madreId: newAve.madreId || "",
      fotoUrl: newAve.fotoUrl || "",
      notas: newAve.notas.trim(),
      pesos: initialPesos,
      trabajos: [],
      peleas: [],
      chat: newAve.notas.trim()
        ? [{ autor: state.usuarioNombre || state.activeRoleLabel.split(" ")[0], hora: "Hoy", texto: newAve.notas.trim() }]
        : [],
    };
    setState((s) => ({
      ...s,
      aves: [created, ...s.aves],
      activeAveId: id,
      showNewAveModal: false,
    }));
    setNewAve({
      placa: "",
      colorPlaca: "",
      nombre: "",
      sexo: "Macho",
      categoriaSexo: "Gallo",
      fechaNac: "",
      sinMarca: false,
      marcaFisica: "",
      plumaje: "Gallino",
      cresta: "Tusa",
      castador: "PROPIO",
      padreId: "",
      madreId: "",
      estado: "Activo",
      ubicacion: "Galpón A",
      coliseoMarcaje: "",
      tipoMarcaje: "",
      noPlacaMarcaje: "",
      marcaje: 8,
      anio: 2026,
      fotoUrl: "",
      incluirPeso: false,
      pesoManual: false,
      lb: 0,
      oz: 0,
      dec: 0,
      notas: "",
    });
  }

  function handleBulkMove() {
    if (!canEdit || !state.selectedIds.length) return;
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        s.selectedIds.includes(a.id)
          ? {
              ...a,
              galpon: bulkGalpon || a.galpon,
              estado: bulkEstado ? getEstadoMeta(bulkEstado).value : a.estado,
            }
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
    setNewPelea((prev) => ({ ...prev, oponente: "", notas: "", video: "", apuesta: "", incluirMonto: false }));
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
      autor: state.usuarioNombre || state.activeRoleLabel.split(" ")[0],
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
    setState({
      ...INITIAL_DATA,
      tab: "inicio",
      search: "",
      searchScope: "TODOS",
      sortBy: "PLACA",
      alertaPesoOnly: false,
      sinGenealogiaOnly: false,
      keypadOpen: false,
      sexoFilter: "TODOS",
      estadoFilter: "TODOS",
      galponFilter: "TODOS",
      marcajeFilter: "TODOS",
      yearFilter: "TODOS",
      castadorFilter: "TODOS",
      torneoFilter: "TODOS",
      selectedIds: [],
    });
  }

  const isDark = state.theme === "dark";
  const surfaceBg = isDark ? "#111827" : "#f8fafc";
  const cardBg = isDark ? "#151e32" : "#ffffff";
  const text = isDark ? "#f8fafc" : "#0f172a";
  const muted = isDark ? "#94a3b8" : "#475569";
  const border = isDark ? "#233047" : "#e2e8f0";
  const pageBackdrop = isDark
    ? "radial-gradient(circle at 50% -10%, rgba(37, 99, 235, 0.16), transparent 55%), #090d16"
    : "radial-gradient(circle at 50% -10%, rgba(37, 99, 235, 0.08), transparent 55%), #f3f5f9";

  const userInitials = (state.usuarioNombre || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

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

  return (
    <div style={{ minHeight: "100vh", background: pageBackdrop, color: text, fontFamily: "system-ui, -apple-system, sans-serif", paddingBottom: 108 }}>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: isDark ? "rgba(17, 24, 39, 0.9)" : "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: `1px solid ${border}`,
          padding: "11px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <div
          onClick={() => setState((s) => ({ ...s, tab: "inicio" }))}
          style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
          title="Ir a la pantalla de bienvenida y reporte"
        >
          {!logoError ? (
            <img
              src={LOGO_SRC}
              alt="Logo de la Traba"
              onError={() => setLogoError(true)}
              style={{ width: 40, height: 40, borderRadius: 11, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg }}
            />
          ) : (
            <div style={{ width: 40, height: 40, borderRadius: 11, background: "linear-gradient(135deg, #2563eb, #1d4ed8)", color: "#fff", fontWeight: 900, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
              TP
            </div>
          )}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 900, fontSize: 17, letterSpacing: "-0.02em" }}>{state.trabaNombre}</span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: "2px 7px",
                  borderRadius: 999,
                  background: isDark ? "rgba(59, 130, 246, 0.18)" : "#dbeafe",
                  color: isDark ? "#60a5fa" : "#1d4ed8",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                TrabaPro
              </span>
            </div>
            <div style={{ fontSize: 12, color: muted }}>
              {dashboardReport.totalAves} aves · Promedio {dashboardReport.promedio}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div
            onClick={() => {
              setIdentityDraft({
                trabaNombre: state.trabaNombre,
                usuarioNombre: state.usuarioNombre,
              });
              setEditingIdentity(true);
              setState((s) => ({ ...s, tab: "inicio" }));
            }}
            title="Toca para editar el nombre de la traba o del usuario"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "5px 10px 5px 6px",
              borderRadius: 999,
              border: `1px solid ${border}`,
              background: surfaceBg,
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "#2563eb",
                color: "#fff",
                fontWeight: 800,
                fontSize: 11,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {userInitials || "US"}
            </div>
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: 12, fontWeight: 800 }}>{state.usuarioNombre}</div>
              <div style={{ fontSize: 10, color: muted }}>{state.activeRoleLabel.split(" ")[0]}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }))}
            style={{ minHeight: 34, padding: "6px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, cursor: "pointer", fontSize: 12, fontWeight: 600 }}
          >
            {isDark ? "Claro" : "Oscuro"}
          </button>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, online: !s.online }))}
            style={{
              minHeight: 34,
              padding: "6px 10px",
              borderRadius: 999,
              border: "none",
              cursor: "pointer",
              fontSize: 11.5,
              fontWeight: 700,
              background: state.online ? "#16a34a" : "#d97706",
              color: "#ffffff",
            }}
          >
            {state.online ? "En línea" : "Offline"}
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: "0 auto", padding: "18px 16px" }}>
        {state.tab === "inicio" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18, fontVariantNumeric: "tabular-nums" }}>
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
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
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
                  <div>
                    <div style={{ fontSize: 11.5, fontWeight: 800, color: "#3b82f6", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      Panel de Operación · {state.activeRoleLabel}
                    </div>
                    <h1 style={{ margin: "3px 0 4px", fontSize: 24, fontWeight: 900, letterSpacing: "-0.02em" }}>
                      {state.trabaNombre}
                    </h1>
                    <div style={{ fontSize: 13.5, color: muted }}>
                      Hola, <strong style={{ color: text }}>{state.usuarioNombre}</strong> · {dashboardReport.totalAves} aves en registro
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
                      border: `1px solid ${border}`,
                      background: cardBg,
                      color: muted,
                      fontWeight: 700,
                      fontSize: 12.5,
                      cursor: "pointer",
                    }}
                  >
                    Editar identidad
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
                    border: "1px solid #2563eb",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 10,
                    alignItems: "end",
                  }}
                >
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    NOMBRE DE LA TRABA
                    <input
                      value={identityDraft.trabaNombre}
                      onChange={(e) => setIdentityDraft((p) => ({ ...p, trabaNombre: e.target.value }))}
                      placeholder="Ej. Traba La Fortaleza"
                      style={{ width: "100%", marginTop: 4, minHeight: 38, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    NOMBRE DEL USUARIO LOGUEADO
                    <input
                      value={identityDraft.usuarioNombre}
                      onChange={(e) => setIdentityDraft((p) => ({ ...p, usuarioNombre: e.target.value }))}
                      placeholder="Ej. Joel Reyes"
                      style={{ width: "100%", marginTop: 4, minHeight: 38, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    />
                  </label>
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      onClick={() => setEditingIdentity(false)}
                      style={{ minHeight: 38, padding: "8px 12px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontWeight: 700, fontSize: 12, cursor: "pointer" }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      style={{ minHeight: 38, padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 800, fontSize: 12, cursor: "pointer" }}
                    >
                      Guardar nombres
                    </button>
                  </div>
                </form>
              )}
            </section>

            {renderBuscadorUX(true)}

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(205px, 1fr))", gap: 14 }}>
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: muted, textTransform: "uppercase" }}>Montos</span>
                  <button
                    type="button"
                    onClick={() => setShowMontosDashboard((v) => !v)}
                    style={{
                      padding: "3px 8px",
                      borderRadius: 7,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: muted,
                      fontSize: 11,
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

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 14 }}>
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
              <section style={{ background: cardBg, border: "1px solid rgba(220, 38, 38, 0.5)", borderRadius: 16, padding: 18 }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: "#dc2626", marginBottom: 10 }}>
                  Alertas de Variación de Peso (&ge; 1 oz)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
                  {dashboardReport.alertasPeso.map(({ ave, diffOz, ultimoPeso }) => (
                    <div
                      key={ave.id}
                      onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        background: surfaceBg,
                        border: `1px solid ${border}`,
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
                      <span style={{ padding: "4px 9px", borderRadius: 999, background: "#dc2626", color: "#fff", fontWeight: 800, fontSize: 11.5 }}>
                        {diffOz > 0 ? `+${diffOz.toFixed(1)}` : diffOz.toFixed(1)} oz
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>Reporte de Nuestros Gallos</div>
                  <div style={{ fontSize: 12.5, color: muted }}>Rendimiento, peso actual y estado de preparación</div>
                </div>
                <button
                  type="button"
                  onClick={() => setState((s) => ({ ...s, tab: "inventario", sexoFilter: "Gallo" }))}
                  style={{
                    minHeight: 36,
                    padding: "7px 12px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: surfaceBg,
                    color: text,
                    fontWeight: 700,
                    fontSize: 12,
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
          <div style={{ display: "flex", flexDirection: "column", gap: 14, fontVariantNumeric: "tabular-nums" }}>
            {renderBuscadorUX(false)}

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <select
                value={state.sexoFilter}
                onChange={(e) => setState((s) => ({ ...s, sexoFilter: e.target.value }))}
                style={{ minHeight: 40, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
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
                style={{ minHeight: 40, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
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
                style={{ minHeight: 40, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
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
                  minHeight: 40,
                  padding: "8px 13px",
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
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, padding: 12, borderRadius: 14, background: cardBg, border: `1px solid ${border}` }}>
                <select value={state.marcajeFilter} onChange={(e) => setState((s) => ({ ...s, marcajeFilter: e.target.value }))} style={{ minHeight: 38, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                  <option value="TODOS">Marcaje: Todos</option>
                  {Array.from({ length: 16 }, (_, idx) => (
                    <option key={idx} value={String(idx)}>Marcaje {idx}</option>
                  ))}
                </select>
                <select value={state.yearFilter} onChange={(e) => setState((s) => ({ ...s, yearFilter: e.target.value }))} style={{ minHeight: 38, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                  <option value="TODOS">Año: Todos</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
                <select value={state.castadorFilter} onChange={(e) => setState((s) => ({ ...s, castadorFilter: e.target.value }))} style={{ minHeight: 38, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                  <option value="TODOS">Castador: Todos</option>
                  <option value="PROPIO">PROPIO</option>
                  <option value="Don Tomás">Don Tomás</option>
                  <option value="Reyes">Reyes</option>
                </select>
              </div>
            )}

            {canEdit && state.selectedIds.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 12, borderRadius: 12, background: cardBg, border: "1px solid #2563eb" }}>
                <strong>{state.selectedIds.length} aves seleccionadas</strong>
                <select value={bulkGalpon} onChange={(e) => setBulkGalpon(e.target.value)} style={{ minHeight: 36, padding: "6px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                  <option value="Galpón A">Galpón A</option>
                  <option value="Galpón B">Galpón B</option>
                  <option value="Galpón C">Galpón C</option>
                  <option value="Galpón D">Galpón D</option>
                </select>
                <select value={bulkEstado} onChange={(e) => setBulkEstado(e.target.value)} style={{ minHeight: 36, padding: "6px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                  <option value="">Mantener estado</option>
                  {ESTADOS_AVE.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={handleBulkMove} style={{ minHeight: 36, padding: "7px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Mover aves
                </button>
              </div>
            )}

            {filteredAves.length === 0 ? (
              <div
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 16,
                  padding: 24,
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 16 }}>No se encontraron ejemplares con ese criterio</div>
                <div style={{ fontSize: 13, color: muted }}>
                  Prueba cambiando el texto de búsqueda, ampliando el alcance o limpiando los filtros activos.
                </div>
                {hasActiveSearchOrFilters && (
                  <button
                    type="button"
                    onClick={clearAllSearchFilters}
                    style={{
                      minHeight: 38,
                      padding: "8px 14px",
                      borderRadius: 10,
                      border: "none",
                      background: "#2563eb",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Restablecer búsqueda y filtros
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
                {filteredAves.map((ave) => {
                  const rec = getRecordSummary(ave.peleas);
                  const lastPeso = ave.pesos?.[ave.pesos.length - 1];
                  const checked = state.selectedIds.includes(ave.id);
                  const birdImgSrc = getBirdImageSrc(ave);
                  return (
                    <div
                      key={ave.id}
                      style={{
                        background: cardBg,
                        border: `1px solid ${border}`,
                        borderRadius: 16,
                        padding: 16,
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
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
                            style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg, flexShrink: 0 }}
                          />
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 16 }}>#{ave.placa} · {ave.nombre}</div>
                            <div style={{ fontSize: 12.5, color: muted, marginTop: 2 }}>
                              {ave.sexo} · {ave.plumaje} · Marcaje {ave.marcaje}
                            </div>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setState((s) => ({
                              ...s,
                              selectedIds: checked ? s.selectedIds.filter((x) => x !== ave.id) : [...s.selectedIds, ave.id],
                            }))
                          }
                        />
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <EstadoBadge estado={ave.estado} border={border} surfaceBg={surfaceBg} text={text} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: muted }}>{ave.galpon}</span>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, paddingTop: 6, borderTop: `1px solid ${border}` }}>
                        <span>Récord: <strong>{rec.textoCorto}</strong></span>
                        <span>Peso: <strong>{formatPeso(lastPeso)}</strong></span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                        style={{
                          minHeight: 40,
                          padding: "9px 12px",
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
            )}
          </div>
        )}

        {state.tab === "ficha" && activeAve && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, tab: "inventario" }))}
                style={{
                  minHeight: 38,
                  padding: "7px 12px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: cardBg,
                  color: text,
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>← Volver al inventario</span>
              </button>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <img
                    src={getBirdImageSrc(activeAve)}
                    alt={`Foto de ${activeAve.nombre}`}
                    onError={(e) => {
                      e.currentTarget.src = makeBirdSvgDataUrl(activeAve.plumaje, activeAve.sexo);
                    }}
                    style={{ width: 68, height: 68, borderRadius: 14, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg }}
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
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <div style={{ fontWeight: 800, fontSize: 15, marginRight: 6 }}>
                    Récord {activeRecord.textoCorto} · Promedio {activeRecord.promedio}
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setIsEditingAve((v) => !v)}
                      style={{
                        minHeight: 36,
                        padding: "7px 12px",
                        borderRadius: 8,
                        border: `1px solid ${isEditingAve ? "#2563eb" : border}`,
                        background: isEditingAve ? "#2563eb" : surfaceBg,
                        color: isEditingAve ? "#fff" : text,
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      {isEditingAve ? "Cerrar edición" : "Editar perfil / Foto"}
                    </button>
                  )}
                </div>
              </div>

              {isEditingAve && canEdit && (
                <form
                  onSubmit={handleSaveAveEdit}
                  style={{
                    marginTop: 14,
                    padding: 14,
                    borderRadius: 12,
                    background: surfaceBg,
                    border: "1px solid #2563eb",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: 14 }}>Editar Perfil y Foto del Ave</div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, padding: 10, borderRadius: 10, background: cardBg, border: `1px solid ${border}` }}>
                    <img
                      src={getBirdImageSrc({ ...activeAve, fotoUrl: editAveForm.fotoUrl, plumaje: editAveForm.plumaje, sexo: editAveForm.sexo })}
                      alt="Vista previa"
                      onError={(e) => {
                        e.currentTarget.src = makeBirdSvgDataUrl(editAveForm.plumaje, editAveForm.sexo);
                      }}
                      style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg }}
                    />
                    <div style={{ flex: 1, minWidth: 190, display: "flex", flexDirection: "column", gap: 6 }}>
                      <label style={{ fontSize: 12, fontWeight: 700 }}>
                        Actualizar imagen:
                        <input type="file" accept="image/*" onChange={handleEditPhotoUpload} style={{ display: "block", marginTop: 4, fontSize: 12 }} />
                      </label>
                      <input
                        placeholder="Ruta o URL de foto (opcional)"
                        value={editAveForm.fotoUrl}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, fotoUrl: e.target.value }))}
                        style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 12 }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 }}>
                    <label style={{ fontSize: 12, color: muted }}>
                      Placa {!canEditPlaca && <span style={{ color: "#d97706" }}>(Solo admin)</span>}
                      <input
                        required
                        disabled={!canEditPlaca}
                        value={editAveForm.placa}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, placa: e.target.value }))}
                        style={{
                          width: "100%",
                          marginTop: 4,
                          padding: "8px 10px",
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
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Sexo
                      <select
                        value={editAveForm.sexo}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, sexo: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, color: muted }}>
                      Castador
                      <input
                        value={editAveForm.castador}
                        onChange={(e) => setEditAveForm((p) => ({ ...p, castador: e.target.value }))}
                        style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                      />
                    </label>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                    <button type="button" onClick={() => setIsEditingAve(false)} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, cursor: "pointer" }}>
                      Cancelar
                    </button>
                    <button type="submit" style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#16a34a", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                      Guardar cambios
                    </button>
                  </div>
                </form>
              )}

              <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: surfaceBg, border: `1px solid ${border}` }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  Consanguinidad: {activeCons.pct}%
                  {activeCons.commonAncestors.length > 0 && (
                    <span>
                      {" "}· Ancestro común: {activeCons.commonAncestors.map((c) => `${c.nombre} (${c.id})`).join(", ")}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 13, color: muted }}>
                  Padre: {activeAve.padreId ? `#${activeAve.padreId} (${avesMap.get(activeAve.padreId)?.nombre || "Ancestro"})` : "No registrado"} ·{" "}
                  Madre: {activeAve.madreId ? `#${activeAve.madreId} (${avesMap.get(activeAve.madreId)?.nombre || "Ancestro"})` : "No registrada"}
                </div>
              </div>
            </div>

            <ArbolGenealogicoInteractivo
              rootAve={activeAve}
              aves={state.aves}
              avesMap={avesMap}
              consanguinidad={activeCons}
              canEdit={canEdit}
              onUpdateParentesco={handleUpdateParentesco}
              onToggleChildLink={handleToggleChildLink}
              border={border}
              cardBg={cardBg}
              bg={surfaceBg}
              text={text}
              muted={muted}
              onSelectFicha={(id) => setState((s) => ({ ...s, activeAveId: id, tab: "ficha" }))}
            />

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <strong>Entrenamiento y Pesos (Lb · Oz · Décimas)</strong>
                {pesoAlerta1Oz && (
                  <span style={{ background: "#dc2626", color: "#fff", padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                    Alerta: variación de {pesoAlerta1Oz} oz (&ge; 1 oz)
                  </span>
                )}
              </div>

              <form onSubmit={handleSavePeso} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12, fontVariantNumeric: "tabular-nums" }}>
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
                      style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 800, fontSize: 16, cursor: "pointer" }}
                    >
                      -
                    </button>
                    <strong style={{ minWidth: 20, textAlign: "center", fontSize: 15 }}>{cuidoForm[unit.key]}</strong>
                    <button
                      type="button"
                      disabled={!canEdit}
                      aria-label={`Aumentar ${unit.label}`}
                      onClick={() => setCuidoForm((prev) => ({ ...prev, [unit.key]: Math.min(unit.max, Number(prev[unit.key]) + 1) }))}
                      style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontWeight: 800, fontSize: 16, cursor: "pointer" }}
                    >
                      +
                    </button>
                  </div>
                ))}
                <input
                  value={cuidoForm.notaPeso}
                  onChange={(e) => setCuidoForm((prev) => ({ ...prev, notaPeso: e.target.value }))}
                  placeholder="Nota del pesaje..."
                  style={{ flex: 1, minWidth: 160, minHeight: 44, padding: "8px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
                {canEdit && (
                  <button
                    type="submit"
                    style={{ minHeight: 44, padding: "8px 16px", borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: 800, cursor: "pointer" }}
                  >
                    Guardar peso
                  </button>
                )}
              </form>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {(activeAve.pesos || []).map((p, idx) => (
                  <div key={idx} style={{ padding: "8px 10px", borderRadius: 8, background: surfaceBg, border: `1px solid ${border}`, fontSize: 13 }}>
                    <strong>{p.fecha}:</strong> {formatPeso(p)} {p.nota ? `· ${p.nota}` : ""}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <strong>Récord de Peleas (incluye Nulas)</strong>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, showPeleaModal: true }))}
                    style={{ padding: "7px 12px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}
                  >
                    + Registrar pelea
                  </button>
                )}
              </div>
              <div style={{ fontSize: 13, color: muted, marginBottom: 10, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span>
                  Victorias: {activeRecord.v} · Derrotas: {activeRecord.d} · Tablas: {activeRecord.t} · Nulas: {activeRecord.n}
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
                {(activeAve.peleas || []).map((p) => (
                  <div key={p.id} style={{ padding: 10, borderRadius: 10, background: surfaceBg, border: `1px solid ${border}`, fontSize: 13, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <div>
                      <strong>{p.resultado}</strong> vs {p.oponente} · {p.coliseo} ({p.torneo}) · {p.tiempo}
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
                                width: 96,
                                padding: "5px 8px",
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
                              padding: "4px 7px",
                              borderRadius: 7,
                              border: `1px solid ${border}`,
                              background: cardBg,
                              color: muted,
                              fontSize: 11,
                              fontWeight: 600,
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
                          padding: "4px 8px",
                          borderRadius: 7,
                          border: `1px solid ${border}`,
                          background: cardBg,
                          color: muted,
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        + Monto
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
              <strong style={{ display: "block", marginBottom: 8 }}>Chat por ave</strong>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                {(activeAve.chat || []).map((m, i) => (
                  <div key={i} style={{ padding: 8, borderRadius: 8, background: surfaceBg, fontSize: 13 }}>
                    <strong>{m.autor}</strong> <span style={{ color: muted }}>({m.hora})</span>: {m.texto}
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendChat} style={{ display: "flex", gap: 8 }}>
                <input
                  value={cuidoForm.chatMsg}
                  onChange={(e) => setCuidoForm((prev) => ({ ...prev, chatMsg: e.target.value }))}
                  placeholder="Escribir nota en el chat del ave..."
                  style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
                />
                <button type="submit" style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Enviar
                </button>
              </form>
            </div>
          </div>
        )}

        {state.tab === "cruces" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {crucesRecomendados.map(({ hen, options }) => (
              <div key={hen.id} style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <img
                    src={getBirdImageSrc(hen)}
                    alt={hen.nombre}
                    style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover", border: `1px solid ${border}`, background: surfaceBg }}
                  />
                  <div style={{ fontWeight: 800, fontSize: 16 }}>
                    Gallina #{hen.placa} — {hen.nombre} ({hen.plumaje})
                  </div>
                </div>
                {options.map((opt) => (
                  <div key={opt.macho.id} style={{ padding: 10, borderRadius: 10, background: surfaceBg, border: `1px solid ${border}`, marginBottom: 8, fontSize: 13 }}>
                    <strong>Recomendado: #{opt.macho.placa} {opt.macho.nombre}</strong> · Efectividad hijos: <strong>{opt.efectividad}%</strong> · Consanguinidad estimada: <strong>{opt.cons.pct}%</strong>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {state.tab === "coliseo" && (
          <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16 }}>
            <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 6 }}>
              Promedio Oficial de la Traba: {globalStats.promedio}
            </div>
            <div style={{ fontSize: 13, color: muted, marginBottom: 14 }}>
              Fórmula: V &divide; (V + D) &times; 1000 · V: {globalStats.v} · D: {globalStats.d} · T: {globalStats.t} · Nulas: {globalStats.n}
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
              <select value={state.torneoFilter} onChange={(e) => setState((s) => ({ ...s, torneoFilter: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                <option value="TODOS">Torneo / Pool: Todos</option>
                <option value="Copa Diciembre">Copa Diciembre</option>
                <option value="Pool Apertura">Pool Apertura</option>
              </select>
              <select value={state.yearFilter} onChange={(e) => setState((s) => ({ ...s, yearFilter: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                <option value="TODOS">Año: Todos</option>
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
              </select>
              <select value={state.castadorFilter} onChange={(e) => setState((s) => ({ ...s, castadorFilter: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
                <option value="TODOS">Castador: Todos</option>
                <option value="Don Tomás">Don Tomás</option>
                <option value="Reyes">Reyes</option>
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {state.aves.flatMap((a) =>
                (a.peleas || [])
                  .filter((p) => {
                    if (state.torneoFilter !== "TODOS" && p.torneo !== state.torneoFilter) return false;
                    if (state.yearFilter !== "TODOS" && !String(p.fecha || "").includes(String(state.yearFilter))) return false;
                    if (state.castadorFilter !== "TODOS" && a.castador !== state.castadorFilter) return false;
                    return true;
                  })
                  .map((p) => (
                    <div key={p.id} style={{ padding: 10, borderRadius: 10, background: surfaceBg, border: `1px solid ${border}`, fontSize: 13 }}>
                      <strong>#{a.placa} {a.nombre}</strong> · <strong>{p.resultado}</strong> vs {p.oponente} · {p.coliseo} ({p.torneo}) · {p.fecha}
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {state.tab === "equipo" && (
          <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>Identidad de la Traba, Equipo y Respaldo</div>
              <div style={{ fontSize: 13, color: muted }}>Personaliza el nombre de tu traba, tu usuario activo y los permisos por código</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, padding: 12, borderRadius: 12, background: surfaceBg, border: `1px solid ${border}` }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                NOMBRE DE LA TRABA
                <input
                  value={state.trabaNombre}
                  onChange={(e) => setState((s) => ({ ...s, trabaNombre: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                USUARIO LOGUEADO
                <input
                  value={state.usuarioNombre}
                  onChange={(e) => setState((s) => ({ ...s, usuarioNombre: e.target.value }))}
                  style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 13 }}
                />
              </label>
            </div>

            <div style={{ fontSize: 13, color: muted }}>
              Códigos de acceso rápido: <strong>482910</strong> (Entrenamiento) · <strong>915004</strong> (Solo lectura) · <strong>770123</strong> (Personalizado) · Cualquier otro código (Administrador)
            </div>
            <form onSubmit={handleCodeUnlock} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                value={state.accessCodeInput}
                onChange={(e) => setState((s) => ({ ...s, accessCodeInput: e.target.value }))}
                placeholder="Código de 6 dígitos..."
                style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
              />
              <button type="submit" style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Cambiar rol
              </button>
              <button type="button" onClick={handleResetDemo} style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text, fontWeight: 700, cursor: "pointer" }}>
                Restaurar datos demo
              </button>
            </form>
          </div>
        )}
      </main>

      {state.showNewAveModal && canEdit && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(2, 6, 23, 0.76)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 14,
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleCreateAve}
            style={{
              width: "100%",
              maxWidth: 680,
              maxHeight: "90vh",
              background: surfaceBg,
              color: text,
              borderRadius: 18,
              border: `1px solid ${border}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                background: cardBg,
                borderBottom: `1px solid ${border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: 18 }}>Registrar Nueva Ave</div>
                <div style={{ fontSize: 12, color: muted }}>Solo ID / Placa es obligatorio; completa lo demás a tu ritmo</div>
              </div>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, showNewAveModal: false }))}
                style={{
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: `1px solid ${border}`,
                  background: surfaceBg,
                  color: text,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 12,
                }}
              >
                Cerrar
              </button>
            </div>

            <div
              style={{
                padding: 16,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 13, letterSpacing: "0.03em", textTransform: "uppercase", color: muted }}>
                    Identidad y Foto
                  </span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <label
                      style={{
                        padding: "6px 10px",
                        borderRadius: 8,
                        border: `1px solid ${border}`,
                        background: surfaceBg,
                        color: text,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Subir foto
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: "none" }} />
                    </label>
                    {newAve.fotoUrl && (
                      <button
                        type="button"
                        onClick={() => setNewAve((p) => ({ ...p, fotoUrl: "" }))}
                        style={{
                          padding: "6px 10px",
                          borderRadius: 8,
                          border: `1px solid ${border}`,
                          background: "transparent",
                          color: muted,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Quitar foto
                      </button>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    border: `1.5px dashed ${border}`,
                    borderRadius: 12,
                    padding: 12,
                    background: surfaceBg,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <img
                    src={getBirdImageSrc({
                      fotoUrl: newAve.fotoUrl,
                      plumaje: newAve.plumaje,
                      sexo: newAve.categoriaSexo,
                    })}
                    alt="Vista previa de ave"
                    onError={(e) => {
                      e.currentTarget.src = makeBirdSvgDataUrl(newAve.plumaje, newAve.categoriaSexo);
                    }}
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 12,
                      objectFit: "cover",
                      border: `1px solid ${border}`,
                      background: cardBg,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: newAve.fotoUrl ? text : muted }}>
                      {newAve.fotoUrl ? "Foto cargada lista para guardar" : "Sin fotos cargadas (usa ícono automático o sube/pega URL)"}
                    </div>
                    <input
                      placeholder="Ruta o URL de foto (ej. /aves/641.png o https://...)"
                      value={newAve.fotoUrl}
                      onChange={(e) => setNewAve((p) => ({ ...p, fotoUrl: e.target.value }))}
                      style={{
                        padding: "8px 10px",
                        borderRadius: 8,
                        border: `1px solid ${border}`,
                        background: cardBg,
                        color: text,
                        fontSize: 12,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    COLOR DE PLACA
                    <select
                      value={newAve.colorPlaca}
                      onChange={(e) => setNewAve((p) => ({ ...p, colorPlaca: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    >
                      <option value="">- Sin Color -</option>
                      <option value="Azul">Azul</option>
                      <option value="Rojo">Rojo</option>
                      <option value="Amarillo">Amarillo</option>
                      <option value="Verde">Verde</option>
                      <option value="Blanco">Blanco</option>
                      <option value="Negro">Negro</option>
                    </select>
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    ID / PLACA <span style={{ color: "#ef4444" }}>*</span>
                    <input
                      required
                      placeholder="Ej. 805"
                      value={newAve.placa}
                      onChange={(e) => setNewAve((p) => ({ ...p, placa: e.target.value }))}
                      style={{
                        width: "100%",
                        marginTop: 5,
                        padding: "10px 12px",
                        borderRadius: 10,
                        border: newAve.placa.trim() ? `1px solid ${border}` : "1px solid rgba(239, 68, 68, 0.65)",
                        background: surfaceBg,
                        color: text,
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    />
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    NOMBRE (OPCIONAL)
                    <input
                      placeholder="Ej. Tornado"
                      value={newAve.nombre}
                      onChange={(e) => setNewAve((p) => ({ ...p, nombre: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    />
                  </label>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, alignItems: "end" }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: muted, marginBottom: 6 }}>SEXO</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {[
                        { label: "Macho", defaultCat: "Gallo" },
                        { label: "Hembra", defaultCat: "Gallina" },
                      ].map((opt) => {
                        const selected = newAve.sexo === opt.label;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() =>
                              setNewAve((p) => ({
                                ...p,
                                sexo: opt.label,
                                categoriaSexo: opt.defaultCat,
                              }))
                            }
                            style={{
                              padding: "10px 12px",
                              borderRadius: 10,
                              border: selected ? "1.5px solid #2563eb" : `1px solid ${border}`,
                              background: selected ? "#2563eb" : surfaceBg,
                              color: selected ? "#ffffff" : text,
                              fontWeight: 800,
                              fontSize: 13,
                              cursor: "pointer",
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    FECHA NAC. (OPCIONAL)
                    <input
                      type="date"
                      value={newAve.fechaNac}
                      onChange={(e) => setNewAve((p) => ({ ...p, fechaNac: e.target.value }))}
                      style={{
                        width: "100%",
                        marginTop: 5,
                        padding: "9px 12px",
                        borderRadius: 10,
                        border: `1px solid ${border}`,
                        background: surfaceBg,
                        color: newAve.fechaNac ? text : muted,
                        fontSize: 13,
                      }}
                    />
                  </label>
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 12, color: muted }}>MARCA FÍSICA</span>
                  <button
                    type="button"
                    onClick={() => setNewAve((p) => ({ ...p, sinMarca: !p.sinMarca, marcaFisica: !p.sinMarca ? "" : p.marcaFisica }))}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "4px 10px",
                      borderRadius: 999,
                      border: `1px solid ${border}`,
                      background: newAve.sinMarca ? "#2563eb" : surfaceBg,
                      color: newAve.sinMarca ? "#fff" : muted,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <span>Sin Marca</span>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        background: "#fff",
                        display: "inline-block",
                      }}
                    />
                  </button>
                </div>

                {!newAve.sinMarca && (
                  <input
                    placeholder="Ej. 1-2-5"
                    value={newAve.marcaFisica}
                    onChange={(e) => setNewAve((p) => ({ ...p, marcaFisica: e.target.value }))}
                    style={{ padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                  />
                )}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    COLOR DE PLUMAJE
                    <select
                      value={newAve.plumaje}
                      onChange={(e) => setNewAve((p) => ({ ...p, plumaje: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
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

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    CRESTA
                    <select
                      value={newAve.cresta}
                      onChange={(e) => setNewAve((p) => ({ ...p, cresta: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    >
                      <option value="Tusa">Tusa</option>
                      <option value="Pava">Pava</option>
                      <option value="Rosa">Rosa</option>
                      <option value="Sencilla">Sencilla</option>
                    </select>
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    CASTADOR (ORIGEN)
                    <select
                      value={newAve.castador}
                      onChange={(e) => setNewAve((p) => ({ ...p, castador: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    >
                      <option value="PROPIO">PROPIO</option>
                      <option value="Don Tomás">Don Tomás</option>
                      <option value="Reyes">Reyes</option>
                    </select>
                  </label>
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 14 }}>Genealogía</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    PADRE
                    <select
                      value={newAve.padreId}
                      onChange={(e) => setNewAve((p) => ({ ...p, padreId: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    >
                      <option value="">Seleccionar Padre</option>
                      {state.aves
                        .filter((a) => a.sexo === "Gallo" || a.sexo === "Pollo")
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            #{m.placa} · {m.nombre} ({m.plumaje})
                          </option>
                        ))}
                    </select>
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    MADRE
                    <select
                      value={newAve.madreId}
                      onChange={(e) => setNewAve((p) => ({ ...p, madreId: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    >
                      <option value="">Seleccionar Madre</option>
                      {state.aves
                        .filter((a) => a.sexo === "Gallina" || a.sexo === "Polla")
                        .map((h) => (
                          <option key={h.id} value={h.id}>
                            #{h.placa} · {h.nombre} ({h.plumaje})
                          </option>
                        ))}
                    </select>
                  </label>
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 14, padding: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                  ESTADO
                  <select
                    value={newAve.estado}
                    onChange={(e) => setNewAve((p) => ({ ...p, estado: e.target.value }))}
                    style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                  >
                    {ESTADOS_AVE.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                  UBICACIÓN / GALPÓN
                  <select
                    value={newAve.ubicacion}
                    onChange={(e) => setNewAve((p) => ({ ...p, ubicacion: e.target.value }))}
                    style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                  >
                    <option value="Galpón A">Galpón A</option>
                    <option value="Galpón B">Galpón B</option>
                    <option value="Galpón C">Galpón C</option>
                    <option value="Galpón D">Galpón D</option>
                  </select>
                </label>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: "0.03em", textTransform: "uppercase", color: muted }}>
                  Marcaje de Coliseo / Anillado
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    ORIGEN / COLISEO DE MARCAJE
                    <input
                      placeholder="Seleccionar Origen / Coliseo"
                      value={newAve.coliseoMarcaje}
                      onChange={(e) => setNewAve((p) => ({ ...p, coliseoMarcaje: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    />
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    TIPO DE MARCAJE
                    <select
                      value={newAve.tipoMarcaje}
                      onChange={(e) => setNewAve((p) => ({ ...p, tipoMarcaje: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    >
                      <option value="">- Seleccionar Marcaje -</option>
                      <option value="Anillo">Anillo</option>
                      <option value="Placa">Placa</option>
                      <option value="Tatuaje">Tatuaje</option>
                    </select>
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 700, color: muted }}>
                    NO. PLACA MARCAJE
                    <input
                      placeholder="Ej. 042"
                      value={newAve.noPlacaMarcaje}
                      onChange={(e) => setNewAve((p) => ({ ...p, noPlacaMarcaje: e.target.value }))}
                      style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, fontSize: 13 }}
                    />
                  </label>
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 800, color: muted, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={Boolean(newAve.incluirPeso)}
                      onChange={(e) =>
                        setNewAve((p) => ({
                          ...p,
                          incluirPeso: e.target.checked,
                          lb: e.target.checked ? p.lb : 0,
                          oz: e.target.checked ? p.oz : 0,
                          dec: e.target.checked ? p.dec : 0,
                        }))
                      }
                    />
                    <span>PESO ACTUAL (OPCIONAL)</span>
                  </label>

                  {newAve.incluirPeso && (
                    <button
                      type="button"
                      onClick={() => setNewAve((p) => ({ ...p, pesoManual: !p.pesoManual }))}
                      style={{
                        padding: "4px 10px",
                        borderRadius: 8,
                        border: "none",
                        background: "transparent",
                        color: "#2563eb",
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      {newAve.pesoManual ? "Usar botones +/-" : "Escribir manual"}
                    </button>
                  )}
                </div>

                {newAve.incluirPeso ? (
                  newAve.pesoManual ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: muted, textAlign: "center" }}>
                        LIBRAS
                        <input
                          type="number"
                          min={0}
                          max={12}
                          value={newAve.lb}
                          onChange={(e) => setNewAve((p) => ({ ...p, lb: Math.max(0, Number(e.target.value) || 0) }))}
                          style={{ width: "100%", marginTop: 4, padding: "9px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, textAlign: "center", fontWeight: 700 }}
                        />
                      </label>
                      <label style={{ fontSize: 12, fontWeight: 700, color: muted, textAlign: "center" }}>
                        ONZAS
                        <input
                          type="number"
                          min={0}
                          max={15}
                          value={newAve.oz}
                          onChange={(e) => setNewAve((p) => ({ ...p, oz: Math.max(0, Number(e.target.value) || 0) }))}
                          style={{ width: "100%", marginTop: 4, padding: "9px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, textAlign: "center", fontWeight: 700 }}
                        />
                      </label>
                      <label style={{ fontSize: 12, fontWeight: 700, color: muted, textAlign: "center" }}>
                        DÉCIMAS
                        <input
                          type="number"
                          min={0}
                          max={9}
                          value={newAve.dec}
                          onChange={(e) => setNewAve((p) => ({ ...p, dec: Math.max(0, Number(e.target.value) || 0) }))}
                          style={{ width: "100%", marginTop: 4, padding: "9px", borderRadius: 10, border: `1px solid ${border}`, background: surfaceBg, color: text, textAlign: "center", fontWeight: 700 }}
                        />
                      </label>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                      {[
                        { label: "LIBRAS", key: "lb", min: 0, max: 12 },
                        { label: "ONZAS", key: "oz", min: 0, max: 15 },
                        { label: "DÉCIMAS", key: "dec", min: 0, max: 9 },
                      ].map((unit) => (
                        <div key={unit.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: muted }}>{unit.label}</span>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", justifyContent: "center" }}>
                            <button
                              type="button"
                              onClick={() => setNewAve((p) => ({ ...p, [unit.key]: Math.max(unit.min, Number(p[unit.key]) - 1) }))}
                              style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid rgba(37,99,235,0.4)", background: isDark ? "rgba(37,99,235,0.16)" : "#eff6ff", color: "#2563eb", fontWeight: 800, fontSize: 16, cursor: "pointer" }}
                            >
                              -
                            </button>
                            <span style={{ minWidth: 24, textAlign: "center", fontWeight: 800, fontSize: 15 }}>{newAve[unit.key]}</span>
                            <button
                              type="button"
                              onClick={() => setNewAve((p) => ({ ...p, [unit.key]: Math.min(unit.max, Number(p[unit.key]) + 1) }))}
                              style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid rgba(37,99,235,0.4)", background: isDark ? "rgba(37,99,235,0.16)" : "#eff6ff", color: "#2563eb", fontWeight: 800, fontSize: 16, cursor: "pointer" }}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <div style={{ textAlign: "center", padding: "8px 0", color: muted, fontSize: 12 }}>
                    <div style={{ fontWeight: 700, letterSpacing: "0.18em", fontSize: 14, marginBottom: 2 }}>- . - . -</div>
                    <div>Sin peso</div>
                  </div>
                )}

                <label style={{ fontSize: 13, fontWeight: 700 }}>
                  Notas
                  <textarea
                    rows={3}
                    placeholder="Observaciones iniciales, temperamento, línea..."
                    value={newAve.notas}
                    onChange={(e) => setNewAve((p) => ({ ...p, notas: e.target.value }))}
                    style={{
                      width: "100%",
                      marginTop: 6,
                      padding: "10px 12px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      background: surfaceBg,
                      color: text,
                      fontSize: 13,
                      resize: "vertical",
                      fontFamily: "inherit",
                    }}
                  />
                </label>
              </div>
            </div>

            <div
              style={{
                padding: "12px 18px",
                background: cardBg,
                borderTop: `1px solid ${border}`,
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
              }}
            >
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, showNewAveModal: false }))}
                style={{
                  padding: "9px 14px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: surfaceBg,
                  color: text,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{
                  padding: "9px 16px",
                  borderRadius: 10,
                  border: "none",
                  background: "#2563eb",
                  color: "#ffffff",
                  fontWeight: 800,
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                Guardar ave
              </button>
            </div>
          </form>
        </div>
      )}

      {state.showPeleaModal && canEdit && activeAve && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(2, 6, 23, 0.72)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <form onSubmit={handleAddPelea} style={{ width: "100%", maxWidth: 440, background: cardBg, color: text, borderRadius: 16, padding: 18, border: `1px solid ${border}`, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 17 }}>Registrar pelea — #{activeAve.placa}</div>
            <select value={newPelea.resultado} onChange={(e) => setNewPelea((p) => ({ ...p, resultado: e.target.value }))} style={{ padding: 9, borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}>
              <option value="Ganó">Ganó</option>
              <option value="Perdió">Perdió</option>
              <option value="Tabla">Tabla</option>
              <option value="Nula">Nula</option>
            </select>
            <input required placeholder="Oponente / Traba rival" value={newPelea.oponente} onChange={(e) => setNewPelea((p) => ({ ...p, oponente: e.target.value }))} style={{ padding: 9, borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }} />
            <input placeholder="Coliseo" value={newPelea.coliseo} onChange={(e) => setNewPelea((p) => ({ ...p, coliseo: e.target.value }))} style={{ padding: 9, borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }} />
            <input placeholder="Torneo o pool" value={newPelea.torneo} onChange={(e) => setNewPelea((p) => ({ ...p, torneo: e.target.value }))} style={{ padding: 9, borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }} />
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(newPelea.incluirMonto)}
                onChange={(e) =>
                  setNewPelea((p) => ({
                    ...p,
                    incluirMonto: e.target.checked,
                    apuesta: e.target.checked ? p.apuesta : "",
                  }))
                }
              />
              <span>Incluir monto / apuesta en esta pelea</span>
            </label>
            {newPelea.incluirMonto && (
              <input
                placeholder="Monto / Apuesta (ej. $1,000)"
                value={newPelea.apuesta}
                onChange={(e) => setNewPelea((p) => ({ ...p, apuesta: e.target.value }))}
                style={{ padding: 9, borderRadius: 8, border: `1px solid ${border}`, background: surfaceBg, color: text }}
              />
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
              <button type="button" onClick={() => setState((s) => ({ ...s, showPeleaModal: false }))} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${border}`, background: "transparent", color: text, cursor: "pointer" }}>
                Cancelar
              </button>
              <button type="submit" style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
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
