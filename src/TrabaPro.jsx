import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "trabapro_prototipo_v8";
const LOGO_SRC = `${import.meta.env.BASE_URL}logo.png`;

// Paleta oficial UI/UX (Dark Mode por defecto)
const UI_THEME = {
  bgCanvas: "#121212",
  bgSurface: "#2A2A32",
  borderSubtle: "rgba(255, 255, 255, 0.08)",
  brandPrimary: "#B71C1C",
  brandPrimaryHover: "#9A1515",
  accentGold: "#D4AF37",
  textPrimary: "#F5F5F5",
  textSecondary: "#B0B0B0",
  statusWin: "#2E7D32",
  statusLoss: "#EF5350",
  statusDraw: "#9E9E9E",
};

const TABULAR_STYLE = {
  fontVariantNumeric: "tabular-nums",
  fontFeatureSettings: '"tnum" 1, "lnum" 1',
};

function makeBirdSvgDataUrl(plumaje = "Gallino", sexo = "Gallo") {
  const palette = {
    Gallino: { body: "#B71C1C", accent: "#D4AF37", wing: "#7f1d1d" },
    Giro: { body: "#d97706", accent: "#D4AF37", wing: "#92400e" },
    Cenizo: { body: "#64748b", accent: "#D4AF37", wing: "#334155" },
    Pinto: { body: "#ea580c", accent: "#D4AF37", wing: "#1e293b" },
    Indio: { body: "#991b1b", accent: "#D4AF37", wing: "#450a0a" },
    Jabao: { body: "#c2410c", accent: "#D4AF37", wing: "#7c2d12" },
    Negro: { body: "#1e293b", accent: "#D4AF37", wing: "#0f172a" },
  };
  const colors = palette[plumaje] || palette.Gallino;
  const combColor =
    sexo === "Gallina" || sexo === "Polla" ? "#f43f5e" : UI_THEME.statusLoss;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="12" fill="#121212"/>
    <circle cx="60" cy="60" r="44" fill="${colors.wing}" opacity="0.55"/>
    <path d="M26 74 C24 52, 42 36, 62 40 C76 43, 86 52, 92 64 C80 76, 56 86, 26 74 Z" fill="${colors.body}"/>
    <path d="M40 62 C52 54, 70 56, 82 66 C70 74, 52 74, 40 62 Z" fill="${colors.wing}"/>
    <circle cx="72" cy="36" r="13" fill="${colors.body}"/>
    <path d="M67 22 C69 15, 75 15, 76 22 C79 16, 84 18, 81 24 Z" fill="${combColor}"/>
    <polygon points="84,35 94,38 84,42" fill="${colors.accent}"/>
    <circle cx="76" cy="34" r="2.2" fill="#F5F5F5"/>
    <line x1="54" y1="78" x2="52" y2="96" stroke="#D4AF37" stroke-width="4" stroke-linecap="round"/>
    <line x1="66" y1="78" x2="68" y2="96" stroke="#D4AF37" stroke-width="4" stroke-linecap="round"/>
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

function parseMontoNumber(val) {
  if (!val) return 0;
  const cleaned = String(val).replace(/[^0-9.,-]/g, "").trim();
  if (!cleaned) return 0;
  if (cleaned.includes(",") && cleaned.includes(".")) {
    const lastComma = cleaned.lastIndexOf(",");
    const lastDot = cleaned.lastIndexOf(".");
    const normalized =
      lastComma > lastDot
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
  return (
    "$" +
    amount.toLocaleString("en-US", {
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

function getRecordSummary(peleas = []) {
  let v = 0,
    d = 0,
    t = 0,
    n = 0;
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

    const sameSire = Boolean(
      targetAve.padreId && candidate.padreId && candidate.padreId === targetAve.padreId
    );
    const sameDam = Boolean(
      targetAve.madreId && candidate.madreId && candidate.madreId === targetAve.madreId
    );

    if (sameSire && sameDam) {
      fullSiblings.push(candidate);
    } else if (sameSire || sameDam) {
      halfSiblings.push(candidate);
    }
  }

  return { fullSiblings, halfSiblings, children };
}

function PedigreeNodeCard({
  roleLabel,
  ave,
  aveIdFallback,
  avesMap,
  branch = "neutral",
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
  const rec = resolvedAve ? getRecordSummary(resolvedAve.peleas) : null;
  const isFemaleRole =
    roleLabel.toLowerCase().includes("madre") || roleLabel.toLowerCase().includes("abuela");
  const isFemaleBird = resolvedAve
    ? resolvedAve.sexo === "Gallina" || resolvedAve.sexo === "Polla"
    : isFemaleRole;

  const imgSrc = resolvedAve
    ? getBirdImageSrc(resolvedAve)
    : makeBirdSvgDataUrl(
        resolvedAve?.plumaje || "Gallino",
        isFemaleBird ? "Gallina" : "Gallo"
      );

  const accentColor =
    branch === "center"
      ? UI_THEME.accentGold
      : branch === "paternal"
      ? "#6366f1"
      : branch === "maternal"
      ? "#ec4899"
      : border;

  const cardSurface =
    branch === "center"
      ? "linear-gradient(145deg, rgba(212, 175, 55, 0.14), rgba(183, 28, 28, 0.10))"
      : branch === "paternal"
      ? "linear-gradient(180deg, rgba(99, 102, 241, 0.08), transparent)"
      : branch === "maternal"
      ? "linear-gradient(180deg, rgba(236, 72, 153, 0.08), transparent)"
      : cardBg;

  const isCenter = branch === "center";

  return (
    <div
      onClick={() => resolvedAve && onFocusAve?.(resolvedAve.id)}
      style={{
        position: "relative",
        background: `${cardSurface}, ${cardBg}`,
        border: isCommonAncestor
          ? `1.5px solid ${UI_THEME.accentGold}`
          : branch === "center"
          ? `1.5px solid ${UI_THEME.accentGold}`
          : `1px solid ${border}`,
        borderTop: `3px solid ${isCommonAncestor ? UI_THEME.accentGold : accentColor}`,
        borderRadius: 12,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        cursor: resolvedAve ? "pointer" : "default",
        minWidth: 0,
        boxShadow:
          branch === "center"
            ? "0 10px 24px rgba(212, 175, 55, 0.14)"
            : "0 4px 12px rgba(0, 0, 0, 0.25)",
        transition: "transform 0.15s ease, border-color 0.15s ease",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            color:
              branch === "center"
                ? UI_THEME.accentGold
                : branch === "paternal"
                ? "#818cf8"
                : branch === "maternal"
                ? "#f472b6"
                : muted,
          }}
        >
          {roleLabel}
        </span>

        {isCommonAncestor ? (
          <span
            style={{
              fontSize: 15,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 999,
              background: UI_THEME.accentGold,
              color: UI_THEME.bgCanvas,
            }}
          >
            Linaje común
          </span>
        ) : (
          <span
            style={{
              ...TABULAR_STYLE,
              fontSize: 15,
              fontWeight: 700,
              padding: "1px 8px",
              borderRadius: 999,
              background: bg,
              border: `1px solid ${border}`,
              color: isFemaleBird ? "#f472b6" : "#60a5fa",
            }}
          >
            {isFemaleBird ? "♀" : "♂"}
          </span>
        )}
      </div>

      {resolvedAve ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src={imgSrc}
              alt={resolvedAve.nombre}
              onError={(e) => {
                e.currentTarget.src = makeBirdSvgDataUrl(resolvedAve.plumaje, resolvedAve.sexo);
              }}
              style={{
                width: branch === "center" ? 52 : 44,
                height: branch === "center" ? 52 : 44,
                borderRadius: 12,
                objectFit: "cover",
                border: `1.5px solid ${isCommonAncestor ? UI_THEME.accentGold : accentColor}`,
                background: bg,
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  ...TABULAR_STYLE,
                  fontWeight: 700,
                  fontSize: 15,
                  color: UI_THEME.accentGold,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Placa #{resolvedAve.placa} · {resolvedAve.nombre}
              </div>
              <div
                style={{
                  ...TABULAR_STYLE,
                  fontSize: 15,
                  color: muted,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6,
                  marginTop: 2,
                }}
              >
                <span>{resolvedAve.plumaje}</span>
                <span>·</span>
                <strong style={{ color: text }}>
                  {rec ? rec.textoCorto : "0V-0D-0T"}
                </strong>
              </div>
            </div>
          </div>

          {!isCenter && (
            <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFocusAve?.(resolvedAve.id);
                }}
                style={{
                  flex: 1,
                  padding: "7px 8px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: muted,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Centrar
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenFicha?.(resolvedAve.id);
                }}
                style={{
                  flex: 1,
                  padding: "7px 8px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: text,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Ver ficha
              </button>
            </div>
          )}
        </>
      ) : (
        <div
          style={{
            ...TABULAR_STYLE,
            padding: "12px 8px",
            fontSize: 15,
            color: muted,
            textAlign: "center",
            border: `1px dashed ${border}`,
            borderRadius: 10,
            background: bg,
          }}
        >
          {aveIdFallback ? `Ancestro #${aveIdFallback}` : "Sin ancestro"}
        </div>
      )}
    </div>
  );
}

function TreeConnector({ columns = 2, color = "#475569", highlight = false }) {
  const stroke = highlight ? UI_THEME.accentGold : color;
  return (
    <div style={{ height: 22, width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" style={{ width: "100%", height: 24, overflow: "visible" }}>
        {columns === 4 ? (
          <>
            <line x1="12.5" y1="0" x2="12.5" y2="12" stroke={stroke} strokeWidth="2" />
            <line x1="37.5" y1="0" x2="37.5" y2="12" stroke={stroke} strokeWidth="2" />
            <line x1="62.5" y1="0" x2="62.5" y2="12" stroke={stroke} strokeWidth="2" />
            <line x1="87.5" y1="0" x2="87.5" y2="12" stroke={stroke} strokeWidth="2" />
            <line x1="12.5" y1="12" x2="37.5" y2="12" stroke="#6366f1" strokeWidth="2" />
            <line x1="62.5" y1="12" x2="87.5" y2="12" stroke="#ec4899" strokeWidth="2" />
            <line x1="25" y1="12" x2="25" y2="24" stroke="#6366f1" strokeWidth="2" />
            <line x1="75" y1="12" x2="75" y2="24" stroke="#ec4899" strokeWidth="2" />
          </>
        ) : (
          <>
            <line x1="25" y1="0" x2="25" y2="12" stroke="#6366f1" strokeWidth="2" />
            <line x1="75" y1="0" x2="75" y2="12" stroke="#ec4899" strokeWidth="2" />
            <line x1="25" y1="12" x2="75" y2="12" stroke={stroke} strokeWidth="2" />
            <line x1="50" y1="12" x2="50" y2="24" stroke={stroke} strokeWidth="2" />
          </>
        )}
      </svg>
    </div>
  );
}

function ArbolGenealogicoInteractivo({
  rootAve,
  aves,
  avesMap,
  consanguinidad,
  canEdit = false,
  onUpdateParents,
  border,
  cardBg,
  bg,
  text,
  muted,
  onSelectFicha,
}) {
  const [focusedId, setFocusedId] = useState(rootAve?.id || "");
  const [compareTargetId, setCompareTargetId] = useState("");
  const [editingLineage, setEditingLineage] = useState(false);

  useEffect(() => {
    setFocusedId(rootAve?.id || "");
    setEditingLineage(false);
  }, [rootAve?.id]);

  const currentAve = avesMap.get(focusedId) || rootAve;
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

  const consPct = currentCons?.pct ?? 0;
  const consColor =
    consPct >= 25
      ? UI_THEME.statusLoss
      : consPct > 0
      ? UI_THEME.accentGold
      : UI_THEME.statusWin;
  const commonIds = new Set((currentCons?.commonAncestors || []).map((a) => a.id));
  const { fullSiblings, halfSiblings, children } = getSiblingsAndChildren(currentAve, aves);

  const compareAve = compareTargetId ? avesMap.get(compareTargetId) : null;
  const compareCons = compareAve
    ? calculateConsanguinidad(
        { id: "cmp", padreId: currentAve.id, madreId: compareAve.id },
        avesMap
      )
    : null;

  const machosDisponibles = aves.filter(
    (a) => a.id !== currentAve.id && (a.sexo === "Gallo" || a.sexo === "Pollo")
  );
  const hembrasDisponibles = aves.filter(
    (a) => a.id !== currentAve.id && (a.sexo === "Gallina" || a.sexo === "Polla")
  );

  return (
    <div
      style={{
        background: cardBg,
        border: `1px solid ${border}`,
        borderRadius: 12,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        boxShadow: "0 10px 26px rgba(0, 0, 0, 0.3)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          paddingBottom: 10,
          borderBottom: `1px solid ${border}`,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 700, fontSize: 17 }}>
              Árbol Genealógico y Parentesco
            </span>
            <span
              style={{
                ...TABULAR_STYLE,
                fontSize: 15,
                fontWeight: 700,
                padding: "3px 10px",
                borderRadius: 999,
                background: bg,
                border: `1px solid ${consColor}`,
                color: consColor,
              }}
            >
              Consanguinidad {consPct}%
            </span>
          </div>
          <div style={{ fontSize: 15, color: muted, marginTop: 4 }}>
            Toca un ancestro para centrar · Azul: paterno · Rosa: materno
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {currentAve.id !== rootAve?.id && (
            <button
              type="button"
              onClick={() => setFocusedId(rootAve.id)}
              style={{
                ...TABULAR_STYLE,
                padding: "8px 12px",
                borderRadius: 10,
                border: "none",
                background: UI_THEME.brandPrimary,
                color: UI_THEME.textPrimary,
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              Volver a #{rootAve.placa}
            </button>
          )}
          {canEdit && typeof onUpdateParents === "function" && (
            <button
              type="button"
              onClick={() => setEditingLineage((v) => !v)}
              style={{
                padding: "8px 12px",
                borderRadius: 10,
                border: `1px solid ${editingLineage ? UI_THEME.accentGold : border}`,
                background: editingLineage ? "rgba(212, 175, 55, 0.14)" : bg,
                color: text,
                fontWeight: 600,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              {editingLineage ? "Cerrar padres" : "Asignar padres"}
            </button>
          )}
        </div>
      </div>

      {editingLineage && canEdit && typeof onUpdateParents === "function" && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: bg,
            border: `1px solid ${UI_THEME.accentGold}`,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 10,
          }}
        >
          <label style={{ fontSize: 15, fontWeight: 600, color: "#818cf8" }}>
            Padre de #{currentAve.placa}
            <select
              value={currentAve.padreId || ""}
              onChange={(e) => onUpdateParents(currentAve.id, { padreId: e.target.value })}
              style={{
                width: "100%",
                marginTop: 6,
                padding: "9px 10px",
                borderRadius: 10,
                border: `1px solid ${border}`,
                background: cardBg,
                color: text,
                fontSize: 15,
              }}
            >
              <option value="">— Sin padre asignado —</option>
              {machosDisponibles.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.placa} · {m.nombre} ({m.plumaje})
                </option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: 15, fontWeight: 600, color: "#f472b6" }}>
            Madre de #{currentAve.placa}
            <select
              value={currentAve.madreId || ""}
              onChange={(e) => onUpdateParents(currentAve.id, { madreId: e.target.value })}
              style={{
                width: "100%",
                marginTop: 6,
                padding: "9px 10px",
                borderRadius: 10,
                border: `1px solid ${border}`,
                background: cardBg,
                color: text,
                fontSize: 15,
              }}
            >
              <option value="">— Sin madre asignada —</option>
              {hembrasDisponibles.map((h) => (
                <option key={h.id} value={h.id}>
                  #{h.placa} · {h.nombre} ({h.plumaje})
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
        <PedigreeNodeCard
          roleLabel="Abuelo Paterno"
          ave={abueloPaterno}
          aveIdFallback={padre?.padreId}
          avesMap={avesMap}
          branch="paternal"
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
          branch="paternal"
          isCommonAncestor={commonIds.has(padre?.madreId)}
          border={border}
          cardBg={cardBg}
          bg={bg}
          text={text}
          muted={muted}
          onFocusAve={setFocusedId}
          onOpenFicha={onSelectFicha}
        />
        <PedigreeNodeCard
          roleLabel="Abuelo Materno"
          ave={abueloMaterno}
          aveIdFallback={madre?.padreId}
          avesMap={avesMap}
          branch="maternal"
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
          branch="maternal"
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

      <TreeConnector columns={4} highlight={consPct > 0} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
        <PedigreeNodeCard
          roleLabel="Padre"
          ave={padre}
          aveIdFallback={currentAve.padreId}
          avesMap={avesMap}
          branch="paternal"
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
          branch="maternal"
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

      <TreeConnector columns={2} highlight={consPct > 0} />

      <PedigreeNodeCard
        roleLabel="Ave Seleccionada"
        ave={currentAve}
        avesMap={avesMap}
        branch="center"
        border={border}
        cardBg={cardBg}
        bg={bg}
        text={text}
        muted={muted}
        onOpenFicha={onSelectFicha}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, marginTop: 4 }}>
        <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}` }}>
          <div style={{ ...TABULAR_STYLE, fontWeight: 700, fontSize: 15, marginBottom: 8 }}>
            Hermanos ({fullSiblings.length + halfSiblings.length})
          </div>
          {fullSiblings.length === 0 && halfSiblings.length === 0 ? (
            <div style={{ fontSize: 15, color: muted }}>Sin hermanos registrados en el plantel.</div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {fullSiblings.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onSelectFicha(h.id)}
                  style={{
                    ...TABULAR_STYLE,
                    padding: "6px 10px",
                    borderRadius: 10,
                    border: `1px solid ${UI_THEME.accentGold}`,
                    background: cardBg,
                    color: text,
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  #{h.placa} {h.nombre} (Entero)
                </button>
              ))}
              {halfSiblings.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onSelectFicha(h.id)}
                  style={{
                    ...TABULAR_STYLE,
                    padding: "6px 10px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: cardBg,
                    color: muted,
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  #{h.placa} {h.nombre} (Medio)
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}` }}>
          <div style={{ ...TABULAR_STYLE, fontWeight: 700, fontSize: 15, marginBottom: 8 }}>
            Crías / Hijos ({children.length})
          </div>
          {children.length === 0 ? (
            <div style={{ fontSize: 15, color: muted }}>Sin crías registradas aún.</div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {children.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectFicha(c.id)}
                  style={{
                    ...TABULAR_STYLE,
                    padding: "6px 10px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: cardBg,
                    color: text,
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  #{c.placa} {c.nombre}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}` }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>
          Simulador de Cruce con #{currentAve.placa}
        </div>
        <select
          value={compareTargetId}
          onChange={(e) => setCompareTargetId(e.target.value)}
          style={{
            width: "100%",
            padding: "9px 10px",
            borderRadius: 10,
            border: `1px solid ${border}`,
            background: cardBg,
            color: text,
            fontSize: 15,
          }}
        >
          <option value="">Selecciona otra ave para estimar consanguinidad...</option>
          {aves
            .filter((a) => a.id !== currentAve.id)
            .map((a) => (
              <option key={a.id} value={a.id}>
                #{a.placa} · {a.nombre} ({a.sexo} · {a.plumaje})
              </option>
            ))}
        </select>

        {compareAve && compareCons && (
          <div style={{ ...TABULAR_STYLE, marginTop: 10, fontSize: 15, color: text }}>
            Cruce estimado #{currentAve.placa} × #{compareAve.placa}:{" "}
            <strong
              style={{
                color:
                  compareCons.pct >= 25
                    ? UI_THEME.statusLoss
                    : compareCons.pct > 0
                    ? UI_THEME.accentGold
                    : UI_THEME.statusWin,
              }}
            >
              {compareCons.pct}% consanguinidad
            </strong>
            {compareCons.commonAncestors.length > 0 && (
              <span style={{ color: muted }}>
                {" "}
                · Ancestros comunes:{" "}
                {compareCons.commonAncestors
                  .map((x) => `#${x.id} ${x.nombre} (${x.contrib}%)`)
                  .join(", ")}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_DATA,
          ...parsed,
          theme: "dark",
          aves: Array.isArray(parsed.aves) && parsed.aves.length > 0 ? parsed.aves : INITIAL_DATA.aves,
        };
      }
    } catch {}
    return INITIAL_DATA;
  });

  const [newAve, setNewAve] = useState({
    placa: "",
    nombre: "",
    plumaje: "Gallino",
    sexo: "Gallo",
    estado: "Cuido",
    galpon: "Galpón A",
    marcaje: 8,
    anio: 2026,
    castador: "Don Tomás",
    padreId: "",
    madreId: "",
    fotoUrl: "",
    lb: 4,
    oz: 2,
    dec: 0,
  });

  const [newPelea, setNewPelea] = useState({
    resultado: "Ganó",
    oponente: "",
    coliseo: "Coliseo Central",
    torneo: "Copa Diciembre",
    tiempo: "4m 00s",
    apuesta: "$1,000",
    fecha: "13 Dic 2026",
    video: "",
    notas: "",
  });

  const [newCuido, setNewCuido] = useState({
    tipo: "Cuido",
    detalle: "",
    lb: 4,
    oz: 1,
    dec: 0,
    notaPeso: "",
  });

  const [chatInput, setChatInput] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? "" : prev));
    }, 2400);
  };

  const isDark = state.theme !== "light";
  const bg = UI_THEME.bgCanvas;
  const cardBg = UI_THEME.bgSurface;
  const text = UI_THEME.textPrimary;
  const muted = UI_THEME.textSecondary;
  const border = UI_THEME.borderSubtle;

  const avesMap = useMemo(() => {
    const map = new Map();
    for (const a of state.aves) map.set(a.id, a);
    return map;
  }, [state.aves]);

  const activeAve = useMemo(
    () => avesMap.get(state.activeAveId) || state.aves[0],
    [avesMap, state.activeAveId, state.aves]
  );

  const canEdit = state.role === "administrador" || state.role === "cuidador";
  const isAdmin = state.role === "administrador";

  const handleRoleAccess = () => {
    const code = state.accessCodeInput.trim();
    if (code === "1234") {
      setState((s) => ({
        ...s,
        role: "administrador",
        activeRoleLabel: "Administrador (Dueño)",
        accessCodeInput: "",
      }));
      showToast("Acceso concedido: Administrador");
    } else if (code === "2222") {
      setState((s) => ({
        ...s,
        role: "cuidador",
        activeRoleLabel: "Cuidador / Galponero",
        accessCodeInput: "",
      }));
      showToast("Acceso concedido: Cuidador");
    } else if (code === "3333") {
      setState((s) => ({
        ...s,
        role: "invitado",
        activeRoleLabel: "Invitado / Socio",
        accessCodeInput: "",
      }));
      showToast("Acceso concedido: Invitado");
    } else {
      showToast("Clave inválida (prueba 1234, 2222 o 3333)");
    }
  };

  const filteredAves = useMemo(() => {
    return state.aves.filter((a) => {
      const q = state.search.trim().toLowerCase();
      const matchSearch =
        !q ||
        a.placa.toLowerCase().includes(q) ||
        a.nombre.toLowerCase().includes(q) ||
        a.plumaje.toLowerCase().includes(q) ||
        a.galpon.toLowerCase().includes(q);
      const matchSexo = state.sexoFilter === "TODOS" || a.sexo === state.sexoFilter;
      const matchEstado = state.estadoFilter === "TODOS" || a.estado === state.estadoFilter;
      const matchGalpon = state.galponFilter === "TODOS" || a.galpon === state.galponFilter;
      const matchMarcaje =
        state.marcajeFilter === "TODOS" || String(a.marcaje) === String(state.marcajeFilter);
      const matchYear =
        state.yearFilter === "TODOS" || String(a.anio) === String(state.yearFilter);
      const matchCastador =
        state.castadorFilter === "TODOS" || a.castador === state.castadorFilter;
      const matchTorneo =
        state.torneoFilter === "TODOS" ||
        (a.peleas || []).some((p) => p.torneo === state.torneoFilter);

      return (
        matchSearch &&
        matchSexo &&
        matchEstado &&
        matchGalpon &&
        matchMarcaje &&
        matchYear &&
        matchCastador &&
        matchTorneo
      );
    });
  }, [
    state.aves,
    state.search,
    state.sexoFilter,
    state.estadoFilter,
    state.galponFilter,
    state.marcajeFilter,
    state.yearFilter,
    state.castadorFilter,
    state.torneoFilter,
  ]);

  const alertaPesoAve = useMemo(() => {
    for (const a of state.aves) {
      if (a.pesos && a.pesos.length >= 2) {
        const first = totalOz(a.pesos[0]);
        const last = totalOz(a.pesos[a.pesos.length - 1]);
        if (first - last >= 1.0) {
          return { ave: a, diffOz: Number((first - last).toFixed(1)) };
        }
      }
    }
    return null;
  }, [state.aves]);

  const statsGlobal = useMemo(() => {
    let totalPeleas = 0,
      ganadas = 0,
      perdidas = 0,
      tablas = 0,
      nulas = 0,
      montoTotal = 0;
    for (const a of state.aves) {
      for (const p of a.peleas || []) {
        totalPeleas += 1;
        montoTotal += parseMontoNumber(p.apuesta);
        if (p.resultado === "Ganó") ganadas += 1;
        else if (p.resultado === "Perdió") perdidas += 1;
        else if (p.resultado === "Tabla") tablas += 1;
        else if (p.resultado === "Nula") nulas += 1;
      }
    }
    const winRatePct =
      ganadas + perdidas > 0 ? ((ganadas / (ganadas + perdidas)) * 100).toFixed(1) : "0.0";
    return { totalPeleas, ganadas, perdidas, tablas, nulas, montoTotal, winRatePct };
  }, [state.aves]);

  const activeRecord = useMemo(
    () => getRecordSummary(activeAve?.peleas || []),
    [activeAve]
  );

  const activeWinPct = useMemo(() => {
    const total = activeRecord.v + activeRecord.d + activeRecord.t;
    if (!total) return "0.0%";
    return `${((activeRecord.v / total) * 100).toFixed(1)}%`;
  }, [activeRecord]);

  const activeAvgTime = useMemo(() => {
    const list = activeAve?.peleas || [];
    if (!list.length) return "00:00";
    let secs = 0;
    let count = 0;
    for (const p of list) {
      const mMatch = /(\d+)\s*m/i.exec(p.tiempo || "");
      const sMatch = /(\d+)\s*s/i.exec(p.tiempo || "");
      const colonMatch = /^(\d{1,2}):(\d{2})$/.exec((p.tiempo || "").trim());
      if (colonMatch) {
        secs += Number(colonMatch[1]) * 60 + Number(colonMatch[2]);
        count += 1;
      } else if (mMatch || sMatch) {
        secs += (mMatch ? Number(mMatch[1]) * 60 : 0) + (sMatch ? Number(sMatch[1]) : 0);
        count += 1;
      }
    }
    if (!count) return list[0].tiempo || "04:00";
    const avg = Math.round(secs / count);
    const mm = String(Math.floor(avg / 60)).padStart(2, "0");
    const ss = String(avg % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }, [activeAve]);

  const activeConsanguinidad = useMemo(
    () => calculateConsanguinidad(activeAve, avesMap),
    [activeAve, avesMap]
  );

  const handleCreateAve = (e) => {
    e.preventDefault();
    if (!canEdit) return showToast("Solo Administrador o Cuidador pueden agregar aves");
    if (!newAve.placa.trim() || !newAve.nombre.trim()) {
      return showToast("Completa placa y nombre");
    }
    const id = newAve.placa.trim();
    if (avesMap.has(id)) return showToast("Ya existe un ave con esa placa");

    const created = {
      id,
      placa: id,
      nombre: newAve.nombre.trim(),
      plumaje: newAve.plumaje,
      sexo: newAve.sexo,
      estado: newAve.estado,
      galpon: newAve.galpon,
      marcaje: Number(newAve.marcaje) || 8,
      anio: Number(newAve.anio) || 2026,
      castador: newAve.castador,
      padreId: newAve.padreId,
      madreId: newAve.madreId,
      fotoUrl: newAve.fotoUrl,
      pesos: [
        {
          fecha: "Hoy",
          lb: Number(newAve.lb) || 4,
          oz: Number(newAve.oz) || 0,
          dec: Number(newAve.dec) || 0,
          nota: "Registro inicial",
        },
      ],
      trabajos: [],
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
    setNewAve({
      placa: "",
      nombre: "",
      plumaje: "Gallino",
      sexo: "Gallo",
      estado: "Cuido",
      galpon: "Galpón A",
      marcaje: 8,
      anio: 2026,
      castador: "Don Tomás",
      padreId: "",
      madreId: "",
      fotoUrl: "",
      lb: 4,
      oz: 2,
      dec: 0,
    });
    showToast(`Ave #${created.placa} registrada`);
  };

  const handleAddPelea = (e) => {
    e.preventDefault();
    if (!canEdit) return showToast("Sin permiso para registrar peleas");
    if (!activeAve) return;

    const fight = {
      id: `p_${Date.now()}`,
      resultado: newPelea.resultado,
      oponente: newPelea.oponente.trim() || "Oponente sin especificar",
      coliseo: newPelea.coliseo.trim() || "Coliseo Central",
      torneo: newPelea.torneo.trim() || "Torneo General",
      tiempo: newPelea.tiempo.trim() || "4m 00s",
      apuesta: newPelea.apuesta.trim() || "$0",
      fecha: newPelea.fecha.trim() || "Hoy",
      video: newPelea.video.trim(),
      notas: newPelea.notas.trim(),
    };

    setState((s) => ({
      ...s,
      showPeleaModal: false,
      aves: s.aves.map((a) => {
        if (a.id !== activeAve.id) return a;
        const nextEstado =
          fight.resultado === "Ganó"
            ? "Ganó"
            : fight.resultado === "Perdió"
            ? "Descanso"
            : a.estado;
        return {
          ...a,
          estado: nextEstado,
          peleas: [fight, ...(a.peleas || [])],
        };
      }),
    }));
    setNewPelea({
      resultado: "Ganó",
      oponente: "",
      coliseo: "Coliseo Central",
      torneo: "Copa Diciembre",
      tiempo: "4m 00s",
      apuesta: "$1,000",
      fecha: "13 Dic 2026",
      video: "",
      notas: "",
    });
    showToast("Pelea guardada");
  };

  const handleAddCuidoYPeso = (e) => {
    e.preventDefault();
    if (!canEdit) return showToast("Sin permiso para registrar cuido/peso");
    if (!activeAve) return;

    setState((s) => ({
      ...s,
      showCuidoModal: false,
      aves: s.aves.map((a) => {
        if (a.id !== activeAve.id) return a;
        const nextTrabajos = newCuido.detalle.trim()
          ? [
              {
                fecha: "Hoy",
                tipo: newCuido.tipo,
                detalle: newCuido.detalle.trim(),
              },
              ...(a.trabajos || []),
            ]
          : a.trabajos || [];

        const nextPesos = [
          ...(a.pesos || []),
          {
            fecha: "Hoy",
            lb: Number(newCuido.lb) || 4,
            oz: Number(newCuido.oz) || 0,
            dec: Number(newCuido.dec) || 0,
            nota: newCuido.notaPeso.trim() || newCuido.tipo,
          },
        ];

        return {
          ...a,
          trabajos: nextTrabajos,
          pesos: nextPesos,
        };
      }),
    }));
    setNewCuido({
      tipo: "Cuido",
      detalle: "",
      lb: 4,
      oz: 1,
      dec: 0,
      notaPeso: "",
    });
    showToast("Control de cuido y peso guardado");
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeAve) return;
    const msg = {
      autor: state.usuarioNombre || "Usuario",
      hora: "Ahora",
      texto: chatInput.trim(),
    };
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) =>
        a.id === activeAve.id ? { ...a, chat: [...(a.chat || []), msg] } : a
      ),
    }));
    setChatInput("");
  };

  const handleUpdateParents = (aveId, { padreId, madreId }) => {
    if (!canEdit) return showToast("Sin permiso para editar genealogía");
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => {
        if (a.id !== aveId) return a;
        return {
          ...a,
          padreId: padreId !== undefined ? padreId : a.padreId,
          madreId: madreId !== undefined ? madreId : a.madreId,
        };
      }),
    }));
    showToast("Genealogía actualizada");
  };

  const toggleSelectAve = (id) => {
    setState((s) => {
      const exists = s.selectedIds.includes(id);
      return {
        ...s,
        selectedIds: exists ? s.selectedIds.filter((x) => x !== id) : [...s.selectedIds, id],
      };
    });
  };

  const applyBatchEstado = (nuevoEstado) => {
    if (!canEdit) return showToast("Sin permiso para cambios masivos");
    if (!state.selectedIds.length) return showToast("Selecciona al menos un ave");
    setState((s) => ({
      ...s,
      aves: s.aves.map((a) => (s.selectedIds.includes(a.id) ? { ...a, estado: nuevoEstado } : a)),
      selectedIds: [],
    }));
    showToast(`Estado "${nuevoEstado}" aplicado`);
  };

  const exportBackupJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trabapro_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Respaldo JSON descargado");
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_DATA);
    showToast("Datos de demostración restaurados");
  };

  const latestWeight =
    activeAve?.pesos && activeAve.pesos.length > 0
      ? activeAve.pesos[activeAve.pesos.length - 1]
      : null;

  const isUndefeated = activeRecord.v > 0 && activeRecord.d === 0 && activeRecord.t === 0;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: bg,
        color: text,
        fontFamily: "'Inter', 'Roboto', system-ui, -apple-system, sans-serif",
        paddingBottom: 96,
      }}
    >
      {/* ENCABEZADO SUPERIOR */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: cardBg,
          borderBottom: `1px solid ${border}`,
          padding: "12px 16px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img
            src={LOGO_SRC}
            alt="TrabaPro"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            style={{ width: 38, height: 38, borderRadius: 10, objectFit: "cover" }}
          />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontWeight: 700, fontSize: 18, color: text }}>
                {state.trabaNombre}
              </span>
              <span
                style={{
                  ...TABULAR_STYLE,
                  fontSize: 15,
                  fontWeight: 600,
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: bg,
                  color: state.online ? UI_THEME.statusWin : UI_THEME.accentGold,
                  border: `1px solid ${border}`,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "999px",
                    background: state.online ? UI_THEME.statusWin : UI_THEME.accentGold,
                  }}
                />
                {state.online ? "Activo" : "Offline"}
              </span>
            </div>
            <div style={{ fontSize: 15, color: muted }}>
              {state.usuarioNombre} · {state.activeRoleLabel}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, online: !s.online }))}
            style={{
              padding: "8px 12px",
              borderRadius: 10,
              border: `1px solid ${border}`,
              background: bg,
              color: text,
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {state.online ? "Simular Offline" : "Conectar"}
          </button>

          {canEdit && (
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, showNewAveModal: true }))}
              style={{
                padding: "9px 14px",
                borderRadius: 10,
                border: "none",
                background: UI_THEME.brandPrimary,
                color: UI_THEME.textPrimary,
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              + Nueva Ave
            </button>
          )}
        </div>
      </header>

      {/* NAVEGACIÓN PRINCIPAL */}
      <nav
        style={{
          display: "flex",
          gap: 8,
          padding: "12px 16px",
          overflowX: "auto",
          borderBottom: `1px solid ${border}`,
          background: bg,
        }}
      >
        {[
          { id: "inicio", label: "Dashboard" },
          { id: "plantel", label: `Plantel (${filteredAves.length})` },
          { id: "ficha", label: `Ejemplar #${activeAve?.placa || ""}` },
          { id: "reportes", label: "Reportes" },
          { id: "ajustes", label: "Ajustes" },
        ].map((t) => {
          const active = state.tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setState((s) => ({ ...s, tab: t.id }))}
              style={{
                ...TABULAR_STYLE,
                padding: "9px 14px",
                borderRadius: 12,
                border: `1px solid ${active ? UI_THEME.accentGold : border}`,
                background: active ? cardBg : "transparent",
                color: active ? UI_THEME.accentGold : muted,
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* ALERTA DE BAJA DE PESO */}
      {alertaPesoAve && (
        <div
          style={{
            ...TABULAR_STYLE,
            margin: "12px 16px 0",
            padding: "12px 14px",
            borderRadius: 12,
            background: cardBg,
            border: `1px solid ${UI_THEME.statusLoss}`,
            color: UI_THEME.textPrimary,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            fontSize: 15,
          }}
        >
          <div>
            <strong style={{ color: UI_THEME.statusLoss }}>Alerta de peso:</strong>{" "}
            #{alertaPesoAve.ave.placa} {alertaPesoAve.ave.nombre} bajó{" "}
            <strong style={{ color: UI_THEME.statusLoss }}>{alertaPesoAve.diffOz} oz</strong> desde
            el control inicial.
          </div>
          <button
            type="button"
            onClick={() =>
              setState((s) => ({ ...s, activeAveId: alertaPesoAve.ave.id, tab: "ficha" }))
            }
            style={{
              padding: "7px 12px",
              borderRadius: 10,
              border: "none",
              background: UI_THEME.brandPrimary,
              color: UI_THEME.textPrimary,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
            }}
          >
            Revisar ave
          </button>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <main style={{ padding: 16, maxWidth: 1120, margin: "0 auto" }}>
        {/* PESTAÑA 1: DASHBOARD / PERFIL PRINCIPAL */}
        {state.tab === "inicio" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Selector rápido de ejemplar */}
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
              {state.aves.map((a) => {
                const selected = a.id === activeAve?.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setState((s) => ({ ...s, activeAveId: a.id }))}
                    style={{
                      ...TABULAR_STYLE,
                      padding: "9px 14px",
                      borderRadius: 12,
                      border: `1px solid ${selected ? UI_THEME.accentGold : border}`,
                      background: selected ? cardBg : "transparent",
                      color: selected ? UI_THEME.accentGold : muted,
                      fontWeight: 700,
                      fontSize: 15,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Placa #{a.placa} · {a.nombre}
                  </button>
                );
              })}
            </div>

            {/* Tarjeta destacada del ejemplar */}
            {activeAve && (
              <section
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <div style={{ position: "relative", width: "100%", height: 220, background: bg }}>
                  <img
                    src={getBirdImageSrc(activeAve)}
                    alt={activeAve.nombre}
                    onError={(e) => {
                      e.currentTarget.src = makeBirdSvgDataUrl(activeAve.plumaje, activeAve.sexo);
                    }}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(180deg, rgba(18,18,18,0.12) 0%, rgba(18,18,18,0.88) 100%)",
                      padding: 14,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    {isUndefeated ? (
                      <span
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          padding: "4px 12px",
                          borderRadius: 999,
                          background: "rgba(212, 175, 55, 0.18)",
                          border: `1px solid ${UI_THEME.accentGold}`,
                          color: UI_THEME.accentGold,
                        }}
                      >
                        ★ INVICTO
                      </span>
                    ) : (
                      <span />
                    )}
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 600,
                        padding: "4px 12px",
                        borderRadius: 999,
                        background: bg,
                        border: `1px solid ${border}`,
                        color: text,
                      }}
                    >
                      {activeAve.estado} · {activeAve.galpon}
                    </span>
                  </div>
                </div>

                <div style={{ padding: 16 }}>
                  <div
                    style={{
                      ...TABULAR_STYLE,
                      fontSize: 17,
                      fontWeight: 700,
                      color: UI_THEME.accentGold,
                    }}
                  >
                    PLACA #{activeAve.placa} · {activeAve.nombre}
                  </div>
                  <div style={{ fontSize: 15, color: muted, marginTop: 4 }}>
                    Línea genética: {activeAve.plumaje} · Padre #{activeAve.padreId || "—"} × Madre #
                    {activeAve.madreId || "—"}
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                      marginTop: 14,
                      paddingTop: 14,
                      borderTop: `1px solid ${border}`,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 15, color: muted }}>Peso actual</div>
                      <div style={{ ...TABULAR_STYLE, fontSize: 18, fontWeight: 700, color: text }}>
                        {formatPeso(latestWeight)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 15, color: muted }}>% Victorias</div>
                      <div
                        style={{
                          ...TABULAR_STYLE,
                          fontSize: 18,
                          fontWeight: 700,
                          color: UI_THEME.statusWin,
                        }}
                      >
                        {activeWinPct}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Cuadrícula 2x2 de estadísticas rápidas */}
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                gap: 12,
              }}
            >
              <div
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: 15, color: muted }}>Ganadas</div>
                <div
                  style={{
                    ...TABULAR_STYLE,
                    fontSize: 22,
                    fontWeight: 700,
                    color: UI_THEME.statusWin,
                    marginTop: 4,
                  }}
                >
                  {activeRecord.v}
                </div>
              </div>

              <div
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: 15, color: muted }}>Perdidas</div>
                <div
                  style={{
                    ...TABULAR_STYLE,
                    fontSize: 22,
                    fontWeight: 700,
                    color: UI_THEME.statusLoss,
                    marginTop: 4,
                  }}
                >
                  {activeRecord.d}
                </div>
              </div>

              <div
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: 15, color: muted }}>Tablas</div>
                <div
                  style={{
                    ...TABULAR_STYLE,
                    fontSize: 22,
                    fontWeight: 700,
                    color: UI_THEME.statusDraw,
                    marginTop: 4,
                  }}
                >
                  {activeRecord.t}
                </div>
              </div>

              <div
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: 15, color: muted }}>Tiempo promedio</div>
                <div
                  style={{
                    ...TABULAR_STYLE,
                    fontSize: 22,
                    fontWeight: 700,
                    color: text,
                    marginTop: 4,
                  }}
                >
                  {activeAvgTime}
                </div>
              </div>
            </section>

            {/* Resumen general de la traba */}
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: 14,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div style={{ ...TABULAR_STYLE, fontSize: 15, color: muted }}>
                Plantel: <strong style={{ color: text }}>{state.aves.length} aves</strong> ·
                Peleas: <strong style={{ color: text }}>{statsGlobal.totalPeleas}</strong> ·
                Efectividad:{" "}
                <strong style={{ color: UI_THEME.statusWin }}>{statsGlobal.winRatePct}%</strong>
              </div>
              <div style={{ ...TABULAR_STYLE, fontSize: 16, fontWeight: 700, color: UI_THEME.accentGold }}>
                Bolsa total: {formatMoneyTotal(statsGlobal.montoTotal)}
              </div>
            </section>
          </div>
        )}

        {/* PESTAÑA 2: PLANTEL */}
        {state.tab === "plantel" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: 14,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 10,
              }}
            >
              <input
                type="text"
                placeholder="Buscar por placa, nombre o plumaje..."
                value={state.search}
                onChange={(e) => setState((s) => ({ ...s, search: e.target.value }))}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: text,
                  fontSize: 15,
                }}
              />

              <select
                value={state.sexoFilter}
                onChange={(e) => setState((s) => ({ ...s, sexoFilter: e.target.value }))}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: text,
                  fontSize: 15,
                }}
              >
                <option value="TODOS">Sexo: Todos</option>
                <option value="Gallo">Gallo</option>
                <option value="Gallina">Gallina</option>
                <option value="Pollo">Pollo</option>
                <option value="Polla">Polla</option>
              </select>

              <select
                value={state.estadoFilter}
                onChange={(e) => setState((s) => ({ ...s, estadoFilter: e.target.value }))}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: text,
                  fontSize: 15,
                }}
              >
                <option value="TODOS">Estado: Todos</option>
                <option value="Cuido">Cuido</option>
                <option value="Ganó">Ganó</option>
                <option value="Descanso">Descanso</option>
                <option value="Cría">Cría</option>
                <option value="Reproductor">Reproductor</option>
              </select>

              <select
                value={state.galponFilter}
                onChange={(e) => setState((s) => ({ ...s, galponFilter: e.target.value }))}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: text,
                  fontSize: 15,
                }}
              >
                <option value="TODOS">Galpón: Todos</option>
                <option value="Galpón A">Galpón A</option>
                <option value="Galpón B">Galpón B</option>
                <option value="Galpón C">Galpón C</option>
                <option value="Galpón D">Galpón D</option>
              </select>
            </div>

            {state.selectedIds.length > 0 && canEdit && (
              <div
                style={{
                  ...TABULAR_STYLE,
                  background: cardBg,
                  border: `1px solid ${UI_THEME.accentGold}`,
                  borderRadius: 12,
                  padding: "10px 14px",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  fontSize: 15,
                }}
              >
                <span>{state.selectedIds.length} aves seleccionadas</span>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {["Cuido", "Descanso", "Cría"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => applyBatchEstado(st)}
                      style={{
                        padding: "7px 12px",
                        borderRadius: 10,
                        border: `1px solid ${border}`,
                        background: bg,
                        color: text,
                        fontSize: 15,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Marcar {st}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 12 }}>
              {filteredAves.map((ave) => {
                const rec = getRecordSummary(ave.peleas);
                const lastW = ave.pesos?.[ave.pesos.length - 1];
                const checked = state.selectedIds.includes(ave.id);
                return (
                  <div
                    key={ave.id}
                    onClick={() => setState((s) => ({ ...s, activeAveId: ave.id, tab: "ficha" }))}
                    style={{
                      background: cardBg,
                      border: `1px solid ${checked ? UI_THEME.accentGold : border}`,
                      borderRadius: 12,
                      padding: 14,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleSelectAve(ave.id)}
                        style={{ width: 18, height: 18, cursor: "pointer" }}
                      />
                      <img
                        src={getBirdImageSrc(ave)}
                        alt={ave.nombre}
                        onError={(e) => {
                          e.currentTarget.src = makeBirdSvgDataUrl(ave.plumaje, ave.sexo);
                        }}
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: 12,
                          objectFit: "cover",
                          border: `1px solid ${UI_THEME.accentGold}`,
                          background: bg,
                        }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ ...TABULAR_STYLE, fontSize: 16, fontWeight: 700, color: UI_THEME.accentGold }}>
                          Placa #{ave.placa} · {ave.nombre}
                        </div>
                        <div style={{ fontSize: 15, color: muted }}>
                          {ave.plumaje} · {ave.sexo}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        ...TABULAR_STYLE,
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 15,
                        paddingTop: 8,
                        borderTop: `1px solid ${border}`,
                      }}
                    >
                      <span>
                        Peso: <strong style={{ color: text }}>{formatPeso(lastW)}</strong>
                      </span>
                      <span style={{ fontWeight: 700, color: UI_THEME.statusWin }}>
                        {rec.textoCorto}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PESTAÑA 3: FICHA DEL EJEMPLAR + ÁRBOL GENEALÓGICO */}
        {state.tab === "ficha" && activeAve && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: 16,
                display: "flex",
                flexWrap: "wrap",
                gap: 16,
                alignItems: "center",
              }}
            >
              <img
                src={getBirdImageSrc(activeAve)}
                alt={activeAve.nombre}
                onError={(e) => {
                  e.currentTarget.src = makeBirdSvgDataUrl(activeAve.plumaje, activeAve.sexo);
                }}
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 12,
                  objectFit: "cover",
                  border: `2px solid ${UI_THEME.accentGold}`,
                  background: bg,
                }}
              />
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ ...TABULAR_STYLE, fontSize: 18, fontWeight: 700, color: UI_THEME.accentGold }}>
                  Placa #{activeAve.placa} · {activeAve.nombre}
                </div>
                <div style={{ ...TABULAR_STYLE, fontSize: 15, color: muted, marginTop: 4 }}>
                  Línea: {activeAve.plumaje} · {activeAve.sexo} · {activeAve.galpon} · Año {activeAve.anio}
                </div>
                <div style={{ ...TABULAR_STYLE, fontSize: 15, color: text, marginTop: 6 }}>
                  Peso: <strong>{formatPeso(latestWeight)}</strong> · Récord:{" "}
                  <strong style={{ color: UI_THEME.statusWin }}>{activeRecord.textoCorto}</strong> ·
                  Consanguinidad: <strong style={{ color: UI_THEME.accentGold }}>{activeConsanguinidad.pct}%</strong>
                </div>
              </div>
              {canEdit && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, showCuidoModal: true }))}
                    style={{
                      padding: "9px 14px",
                      borderRadius: 10,
                      border: `1px solid ${border}`,
                      background: bg,
                      color: text,
                      fontSize: 15,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    + Cuido / Peso
                  </button>
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, showPeleaModal: true }))}
                    style={{
                      padding: "9px 14px",
                      borderRadius: 10,
                      border: "none",
                      background: UI_THEME.brandPrimary,
                      color: UI_THEME.textPrimary,
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    + Registrar Pelea
                  </button>
                </div>
              )}
            </section>

            {/* Historial de peleas */}
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: 16,
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>
                Historial de Combates ({(activeAve.peleas || []).length})
              </div>
              {(activeAve.peleas || []).length === 0 ? (
                <div style={{ fontSize: 15, color: muted }}>Sin peleas registradas para este ejemplar.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {activeAve.peleas.map((p) => {
                    const resColor =
                      p.resultado === "Ganó"
                        ? UI_THEME.statusWin
                        : p.resultado === "Perdió"
                        ? UI_THEME.statusLoss
                        : UI_THEME.statusDraw;
                    return (
                      <div
                        key={p.id}
                        style={{
                          ...TABULAR_STYLE,
                          padding: 12,
                          borderRadius: 10,
                          background: bg,
                          border: `1px solid ${border}`,
                          fontSize: 15,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                          <strong style={{ color: resColor }}>{p.resultado}</strong>
                          <span style={{ color: UI_THEME.accentGold, fontWeight: 700 }}>{p.apuesta}</span>
                        </div>
                        <div style={{ color: text, marginTop: 4 }}>
                          vs {p.oponente} · {p.coliseo} ({p.torneo})
                        </div>
                        <div style={{ color: muted, marginTop: 2 }}>
                          Fecha: {p.fecha} · Tiempo: {p.tiempo}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Árbol genealógico interactivo */}
            <ArbolGenealogicoInteractivo
              rootAve={activeAve}
              aves={state.aves}
              avesMap={avesMap}
              consanguinidad={activeConsanguinidad}
              canEdit={canEdit}
              onUpdateParents={handleUpdateParents}
              border={border}
              cardBg={cardBg}
              bg={bg}
              text={text}
              muted={muted}
              onSelectFicha={(id) => setState((s) => ({ ...s, activeAveId: id, tab: "ficha" }))}
            />

            {/* Bitácora del equipo */}
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: 16,
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>
                Notas del Galpón / Equipo
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                {(activeAve.chat || []).length === 0 ? (
                  <div style={{ fontSize: 15, color: muted }}>Sin notas todavía.</div>
                ) : (
                  activeAve.chat.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        ...TABULAR_STYLE,
                        padding: 10,
                        borderRadius: 10,
                        background: bg,
                        border: `1px solid ${border}`,
                        fontSize: 15,
                      }}
                    >
                      <strong style={{ color: UI_THEME.accentGold }}>{m.autor}</strong>{" "}
                      <span style={{ color: muted }}>· {m.hora}</span>
                      <div style={{ marginTop: 4 }}>{m.texto}</div>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendChat} style={{ display: "flex", gap: 8 }}>
                <input
                  type="text"
                  placeholder="Escribir nota de cuido o observación..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: bg,
                    color: text,
                    fontSize: 15,
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "none",
                    background: UI_THEME.brandPrimary,
                    color: UI_THEME.textPrimary,
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Enviar
                </button>
              </form>
            </section>
          </div>
        )}

        {/* PESTAÑA 4: REPORTES */}
        {state.tab === "reportes" && (
          <div
            style={{
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: 12,
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700 }}>Resumen de Rendimiento y Torneos</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
              <div style={{ padding: 12, borderRadius: 10, background: bg, border: `1px solid ${border}` }}>
                <div style={{ fontSize: 15, color: muted }}>Victorias</div>
                <div style={{ ...TABULAR_STYLE, fontSize: 22, fontWeight: 700, color: UI_THEME.statusWin }}>
                  {statsGlobal.ganadas}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: bg, border: `1px solid ${border}` }}>
                <div style={{ fontSize: 15, color: muted }}>Derrotas</div>
                <div style={{ ...TABULAR_STYLE, fontSize: 22, fontWeight: 700, color: UI_THEME.statusLoss }}>
                  {statsGlobal.perdidas}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: bg, border: `1px solid ${border}` }}>
                <div style={{ fontSize: 15, color: muted }}>Tablas</div>
                <div style={{ ...TABULAR_STYLE, fontSize: 22, fontWeight: 700, color: UI_THEME.statusDraw }}>
                  {statsGlobal.tablas}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: bg, border: `1px solid ${border}` }}>
                <div style={{ fontSize: 15, color: muted }}>Bolsas acumuladas</div>
                <div style={{ ...TABULAR_STYLE, fontSize: 20, fontWeight: 700, color: UI_THEME.accentGold }}>
                  {formatMoneyTotal(statsGlobal.montoTotal)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 5: AJUSTES */}
        {state.tab === "ajustes" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 700 }}>Traba y Acceso</div>
              <label style={{ fontSize: 15, color: muted }}>
                Nombre de la traba / criadero
                <input
                  type="text"
                  value={state.trabaNombre}
                  onChange={(e) => setState((s) => ({ ...s, trabaNombre: e.target.value }))}
                  style={{
                    width: "100%",
                    marginTop: 6,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: bg,
                    color: text,
                    fontSize: 15,
                    boxSizing: "border-box",
                  }}
                />
              </label>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  type="password"
                  placeholder="Clave (1234 Admin, 2222 Cuidador, 3333 Invitado)"
                  value={state.accessCodeInput}
                  onChange={(e) => setState((s) => ({ ...s, accessCodeInput: e.target.value }))}
                  style={{
                    flex: 1,
                    minWidth: 220,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: `1px solid ${border}`,
                    background: bg,
                    color: text,
                    fontSize: 15,
                  }}
                />
                <button
                  type="button"
                  onClick={handleRoleAccess}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 10,
                    border: "none",
                    background: UI_THEME.brandPrimary,
                    color: UI_THEME.textPrimary,
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Cambiar rol
                </button>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
                <button
                  type="button"
                  onClick={exportBackupJson}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: `1px solid ${UI_THEME.accentGold}`,
                    background: bg,
                    color: UI_THEME.accentGold,
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Exportar JSON
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={resetDemoData}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: `1px solid ${UI_THEME.statusLoss}`,
                      background: bg,
                      color: UI_THEME.statusLoss,
                      fontSize: 15,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Restaurar demo
                  </button>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* FOOTER FIJO CON ACCIONES RÁPIDAS */}
      <footer
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "10px 14px 14px",
          background: "rgba(18, 18, 18, 0.96)",
          borderTop: `1px solid ${border}`,
          display: "flex",
          gap: 8,
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 25,
        }}
      >
        <button
          type="button"
          onClick={() => setState((s) => ({ ...s, tab: "inicio" }))}
          style={{
            flex: 1,
            minHeight: 46,
            borderRadius: 12,
            border: `1px solid ${state.tab === "inicio" ? UI_THEME.accentGold : border}`,
            background: state.tab === "inicio" ? cardBg : bg,
            color: state.tab === "inicio" ? UI_THEME.accentGold : text,
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Inicio
        </button>

        <button
          type="button"
          onClick={() => setState((s) => ({ ...s, tab: "plantel" }))}
          style={{
            flex: 1,
            minHeight: 46,
            borderRadius: 12,
            border: `1px solid ${state.tab === "plantel" ? UI_THEME.accentGold : border}`,
            background: state.tab === "plantel" ? cardBg : bg,
            color: state.tab === "plantel" ? UI_THEME.accentGold : text,
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Plantel
        </button>

        {canEdit && (
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showCuidoModal: true }))}
            style={{
              flex: 1,
              minHeight: 46,
              borderRadius: 12,
              border: `1px solid ${border}`,
              background: cardBg,
              color: text,
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cuido/Peso
          </button>
        )}

        {canEdit && (
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, showPeleaModal: true }))}
            style={{
              ...TABULAR_STYLE,
              flex: 1.4,
              minHeight: 46,
              borderRadius: 12,
              border: "none",
              background: UI_THEME.brandPrimary,
              color: UI_THEME.textPrimary,
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            + Pelea #{activeAve?.placa || ""}
          </button>
        )}
      </footer>

      {/* MODAL NUEVA AVE */}
      {state.showNewAveModal && (
        <div
          onClick={() => setState((s) => ({ ...s, showNewAveModal: false }))}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 40,
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateAve}
            style={{
              width: "100%",
              maxWidth: 460,
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: 12,
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700, color: UI_THEME.accentGold }}>
              Registrar Nuevo Ejemplar
            </div>
            <input
              type="text"
              placeholder="Placa / Anillo (ej. 805)"
              value={newAve.placa}
              onChange={(e) => setNewAve((v) => ({ ...v, placa: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
            />
            <input
              type="text"
              placeholder="Nombre del ejemplar"
              value={newAve.nombre}
              onChange={(e) => setNewAve((v) => ({ ...v, nombre: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <select
                value={newAve.plumaje}
                onChange={(e) => setNewAve((v) => ({ ...v, plumaje: e.target.value }))}
                style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
              >
                {["Gallino", "Giro", "Cenizo", "Pinto", "Indio", "Jabao", "Negro"].map((pl) => (
                  <option key={pl} value={pl}>{pl}</option>
                ))}
              </select>
              <select
                value={newAve.sexo}
                onChange={(e) => setNewAve((v) => ({ ...v, sexo: e.target.value }))}
                style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
              >
                <option value="Gallo">Gallo</option>
                <option value="Gallina">Gallina</option>
                <option value="Pollo">Pollo</option>
                <option value="Polla">Polla</option>
              </select>
            </div>
            <label style={{ fontSize: 15, color: muted }}>
              Fotografía del ejemplar
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  compressImageFile(e.target.files?.[0], (compressed) =>
                    setNewAve((v) => ({ ...v, fotoUrl: compressed }))
                  )
                }
                style={{ display: "block", marginTop: 6, fontSize: 15, color: text }}
              />
            </label>
            <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, showNewAveModal: false }))}
                style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: muted, fontSize: 15, fontWeight: 600, cursor: "pointer" }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ flex: 1, padding: 11, borderRadius: 10, border: "none", background: UI_THEME.brandPrimary, color: text, fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                Guardar Ave
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL NUEVA PELEA */}
      {state.showPeleaModal && activeAve && (
        <div
          onClick={() => setState((s) => ({ ...s, showPeleaModal: false }))}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 40,
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddPelea}
            style={{
              width: "100%",
              maxWidth: 460,
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: 12,
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ ...TABULAR_STYLE, fontSize: 18, fontWeight: 700, color: UI_THEME.accentGold }}>
              Nueva Pelea · Placa #{activeAve.placa}
            </div>
            <select
              value={newPelea.resultado}
              onChange={(e) => setNewPelea((v) => ({ ...v, resultado: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
            >
              <option value="Ganó">Ganó</option>
              <option value="Perdió">Perdió</option>
              <option value="Tabla">Tabla</option>
              <option value="Nula">Nula</option>
            </select>
            <input
              type="text"
              placeholder="Oponente / Traba rival"
              value={newPelea.oponente}
              onChange={(e) => setNewPelea((v) => ({ ...v, oponente: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input
                type="text"
                placeholder="Tiempo (ej. 4m 15s)"
                value={newPelea.tiempo}
                onChange={(e) => setNewPelea((v) => ({ ...v, tiempo: e.target.value }))}
                style={{ ...TABULAR_STYLE, padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
              />
              <input
                type="text"
                placeholder="Apuesta (ej. $1,500)"
                value={newPelea.apuesta}
                onChange={(e) => setNewPelea((v) => ({ ...v, apuesta: e.target.value }))}
                style={{ ...TABULAR_STYLE, padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
              />
            </div>
            <input
              type="text"
              placeholder="Torneo / Coliseo"
              value={newPelea.torneo}
              onChange={(e) => setNewPelea((v) => ({ ...v, torneo: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
            />
            <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, showPeleaModal: false }))}
                style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: muted, fontSize: 15, fontWeight: 600, cursor: "pointer" }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ flex: 1, padding: 11, borderRadius: 10, border: "none", background: UI_THEME.brandPrimary, color: text, fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                Guardar Pelea
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL CUIDO Y PESO */}
      {state.showCuidoModal && activeAve && (
        <div
          onClick={() => setState((s) => ({ ...s, showCuidoModal: false }))}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 40,
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddCuidoYPeso}
            style={{
              width: "100%",
              maxWidth: 460,
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: 12,
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ ...TABULAR_STYLE, fontSize: 18, fontWeight: 700, color: UI_THEME.accentGold }}>
              Cuido y Peso · Placa #{activeAve.placa}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <input
                type="number"
                placeholder="Lb"
                value={newCuido.lb}
                onChange={(e) => setNewCuido((v) => ({ ...v, lb: e.target.value }))}
                style={{ ...TABULAR_STYLE, padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
              />
              <input
                type="number"
                placeholder="Oz"
                value={newCuido.oz}
                onChange={(e) => setNewCuido((v) => ({ ...v, oz: e.target.value }))}
                style={{ ...TABULAR_STYLE, padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
              />
              <input
                type="number"
                placeholder="Dec"
                value={newCuido.dec}
                onChange={(e) => setNewCuido((v) => ({ ...v, dec: e.target.value }))}
                style={{ ...TABULAR_STYLE, padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
              />
            </div>
            <input
              type="text"
              placeholder="Detalle de cuido, tope o medicamento"
              value={newCuido.detalle}
              onChange={(e) => setNewCuido((v) => ({ ...v, detalle: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: text, fontSize: 15 }}
            />
            <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, showCuidoModal: false }))}
                style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${border}`, background: bg, color: muted, fontSize: 15, fontWeight: 600, cursor: "pointer" }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ flex: 1, padding: 11, borderRadius: 10, border: "none", background: UI_THEME.brandPrimary, color: text, fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                Guardar Control
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 80,
            left: "50%",
            transform: "translateX(-50%)",
            background: cardBg,
            color: text,
            border: `1px solid ${UI_THEME.accentGold}`,
            padding: "10px 16px",
            borderRadius: 12,
            fontSize: 15,
            fontWeight: 600,
            zIndex: 50,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
