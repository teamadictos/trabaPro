import React, { useMemo, useState } from "react";

const SAMPLE_AVES = [
  {
    id: "ave-101",
    placa: "101",
    nombre: "Relámpago",
    sexo: "M",
    plumaje: "Jiro",
    padreId: "ave-201",
    madreId: "ave-202",
    peleas: [{ resultado: "G", rival: "#504", duracion: "8m 12s" }],
  },
  {
    id: "ave-201",
    placa: "201",
    nombre: "Trueno",
    sexo: "M",
    plumaje: "Pinto",
    padreId: "ave-301",
    madreId: "ave-302",
    peleas: [{ resultado: "G", rival: "#610", duracion: "6m 40s" }],
  },
  {
    id: "ave-202",
    placa: "202",
    nombre: "Mariposa",
    sexo: "H",
    plumaje: "Ceniza",
    padreId: "ave-303",
    madreId: "ave-304",
    peleas: [],
  },
  {
    id: "ave-301",
    placa: "301",
    nombre: "Ciclón",
    sexo: "M",
    plumaje: "Colorado",
    padreId: null,
    madreId: null,
    peleas: [],
  },
  {
    id: "ave-302",
    placa: "302",
    nombre: "Perla",
    sexo: "H",
    plumaje: "Blanca",
    padreId: null,
    madreId: null,
    peleas: [],
  },
  {
    id: "ave-303",
    placa: "303",
    nombre: "Titán",
    sexo: "M",
    plumaje: "Giro",
    padreId: null,
    madreId: null,
    peleas: [],
  },
  {
    id: "ave-304",
    placa: "304",
    nombre: "Estrella",
    sexo: "H",
    plumaje: "Jabao",
    padreId: null,
    madreId: null,
    peleas: [],
  },
];

function getBirdImageSrc(ave) {
  return ave?.foto || makeBirdSvgDataUrl(ave?.plumaje, ave?.sexo);
}

function makeBirdSvgDataUrl(plumaje = "Ave", sexo = "M") {
  const fill = sexo === "H" ? "#ff89c4" : "#b3e5fc";
  const stroke = sexo === "H" ? "#ff2190" : "#64b5f6";
  const label = encodeURIComponent((plumaje || "AVE").slice(0, 10));
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><rect width='80' height='80' rx='16' fill='${encodeURIComponent(fill)}' stroke='${encodeURIComponent(stroke)}' stroke-width='3'/><text x='40' y='45' text-anchor='middle' font-family='Arial, sans-serif' font-size='12' font-weight='bold' fill='%23111827'>${label}</text></svg>`;
}

function getRecordSummary(peleas = []) {
  const ganadas = peleas.filter((p) => p.resultado === "G").length;
  const perdidas = peleas.filter((p) => p.resultado === "P").length;
  const tablas = peleas.filter((p) => p.resultado === "T").length;
  return {
    ganadas,
    perdidas,
    tablas,
    textoCorto: `${ganadas}G-${perdidas}P-${tablas}T`,
  };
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
    ? "rgba(59, 130, 246, 0.14)"
    : useParentColor
    ? isFemaleRole
      ? "#ff89c4"
      : "#b3e5fc"
    : cardBg;

  const boxBorder = isCommonAncestor
    ? "2px solid #f59e0b"
    : isCenter
    ? "1.5px solid #3b82f6"
    : useParentColor
    ? `2px solid ${isFemaleRole ? "#ff2190" : "#64b5f6"}`
    : `1px solid ${border}`;

  const boxTextColor = useParentColor
    ? isFemaleRole
      ? "#2e061b"
      : "#0d2b3e"
    : text;

  const labelColor = isCenter
    ? "#60a5fa"
    : useParentColor
    ? isFemaleRole
      ? "#5c0d36"
      : "#103a54"
    : muted;

  const canClick = Boolean(resolvedAve);

  return (
    <div
      onClick={() => resolvedAve && onFocusAve?.(resolvedAve.id)}
      style={{
        background: boxBackground,
        border: boxBorder,
        color: boxTextColor,
        borderRadius: 12,
        padding: 10,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        cursor: canClick ? "pointer" : "default",
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", color: labelColor }}>
          {roleLabel}
        </span>
        {isCommonAncestor && (
          <span style={{ fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: "#f59e0b", color: "#090d16" }}>
            Linaje común
          </span>
        )}
      </div>

      {useParentColor ? (
        <div style={{ padding: "8px 4px", textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontWeight: 900, fontSize: 16, letterSpacing: "0.02em" }}>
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
                padding: "4px 9px",
                borderRadius: 7,
                border: `1px solid ${isFemaleRole ? "#ff2190" : "#64b5f6"}`,
                background: isFemaleRole ? "rgba(255, 255, 255, 0.55)" : "rgba(255, 255, 255, 0.65)",
                color: boxTextColor,
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Ver ficha
            </button>
          )}
        </div>
      ) : resolvedAve ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <img
              src={getBirdImageSrc(resolvedAve)}
              alt={resolvedAve.nombre}
              onError={(e) => {
                e.currentTarget.src = makeBirdSvgDataUrl(resolvedAve.plumaje, resolvedAve.sexo);
              }}
              style={{ width: 38, height: 38, borderRadius: 9, objectFit: "cover", border: `1px solid ${border}`, background: bg, flexShrink: 0 }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                #{resolvedAve.placa} · {resolvedAve.nombre}
              </div>
              <div style={{ fontSize: 11, color: muted }}>
                {resolvedAve.plumaje} · {getRecordSummary(resolvedAve.peleas).textoCorto}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div style={{ padding: "10px 4px", fontSize: 12, color: muted, textAlign: "center" }}>
          Sin registro
        </div>
      )}
    </div>
  );
}

export function ArbolGenealogicoInteractivo({
  aves = SAMPLE_AVES,
  selectedAveId,
  onSelectFicha,
  theme = "dark",
}) {
  const isDark = theme === "dark";
  const bg = isDark ? "#0f172a" : "#ffffff";
  const cardBg = isDark ? "#1e293b" : "#f8fafc";
  const border = isDark ? "#334155" : "#cbd5e1";
  const text = isDark ? "#f8fafc" : "#0f172a";
  const muted = isDark ? "#94a3b8" : "#64748b";

  const avesMap = useMemo(() => {
    const map = new Map();
    aves.forEach((a) => map.set(a.id, a));
    return map;
  }, [aves]);

  const [focusedId, setFocusedId] = useState(selectedAveId || aves[0]?.id || "");
  const currentAve = avesMap.get(focusedId) || avesMap.get(selectedAveId) || aves[0] || null;

  if (!currentAve) {
    return <div style={{ color: muted, padding: 16 }}>No hay aves registradas.</div>;
  }

  const padre = currentAve.padreId ? avesMap.get(currentAve.padreId) || null : null;
  const madre = currentAve.madreId ? avesMap.get(currentAve.madreId) || null : null;
  const abueloPaterno = padre?.padreId ? avesMap.get(padre.padreId) || null : null;
  const abuelaPaterna = padre?.madreId ? avesMap.get(padre.madreId) || null : null;
  const abueloMaterno = madre?.padreId ? avesMap.get(madre.padreId) || null : null;
  const abuelaMaterna = madre?.madreId ? avesMap.get(madre.madreId) || null : null;

  const commonIds = new Set();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, color: text }}>
      {/* 1. Padre y 2. Madre */}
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

      {/* 3. Abuelo Paterno, 4. Abuela Paterna, 5. Abuelo Materno y 6. Abuela Materna */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
        <PedigreeNodeCard
          roleLabel="Abuelo Paterno"
          ave={abueloPaterno}
          aveIdFallback={padre?.padreId}
          avesMap={avesMap}
          isCommonAncestor={commonIds.has(padre?.padreId)}
          border={border}
          cardBg={bg}
          bg={cardBg}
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
          cardBg={bg}
          bg={cardBg}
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
          isCommonAncestor={commonIds.has(madre?.padreId)}
          border={border}
          cardBg={bg}
          bg={cardBg}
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
          cardBg={bg}
          bg={cardBg}
          text={text}
          muted={muted}
          onFocusAve={setFocusedId}
          onOpenFicha={onSelectFicha}
        />
      </div>

      {/* Ave seleccionada */}
      <PedigreeNodeCard
        roleLabel="Ave seleccionada"
        ave={currentAve}
        avesMap={avesMap}
        isCenter
        border={border}
        cardBg={cardBg}
        bg={bg}
        text={text}
        muted={muted}
        onOpenFicha={onSelectFicha}
      />
    </div>
  );
}

export default function TrabaPro() {
  return (
    <div style={{ minHeight: "100vh", background: "#090d16", padding: 24, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 20 }}>
        <h1 style={{ color: "#f8fafc", margin: "0 0 16px 0", fontSize: 20 }}>
          TrabaPro — Árbol Genealógico
        </h1>
        <ArbolGenealogicoInteractivo />
      </div>
    </div>
  );
}
