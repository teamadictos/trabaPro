function PedigreeNodeCard({
  roleLabel,
  ave,
  aveIdFallback,
  avesMap,
  branch = "neutral", // "paternal" | "maternal" | "center" | "neutral"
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
    : makeBirdSvgDataUrl(resolvedAve?.plumaje || "Gallino", isFemaleBird ? "Gallina" : "Gallo");

  const accentColor =
    branch === "center"
      ? "#3b82f6"
      : branch === "paternal"
      ? "#6366f1"
      : branch === "maternal"
      ? "#ec4899"
      : border;

  const cardSurface =
    branch === "center"
      ? "linear-gradient(145deg, rgba(37, 99, 235, 0.16), rgba(99, 102, 241, 0.08))"
      : branch === "paternal"
      ? "linear-gradient(180deg, rgba(99, 102, 241, 0.07), transparent)"
      : branch === "maternal"
      ? "linear-gradient(180deg, rgba(236, 72, 153, 0.07), transparent)"
      : cardBg;

  return (
    <div
      onClick={() => resolvedAve && onFocusAve?.(resolvedAve.id)}
      style={{
        position: "relative",
        background: `${cardSurface}, ${cardBg}`,
        border: isCommonAncestor
          ? "1.5px solid #f59e0b"
          : branch === "center"
          ? "1.5px solid #3b82f6"
          : `1px solid ${border}`,
        borderTop: `3px solid ${isCommonAncestor ? "#f59e0b" : accentColor}`,
        borderRadius: 14,
        padding: 11,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        cursor: resolvedAve ? "pointer" : "default",
        minWidth: 0,
        boxShadow:
          branch === "center"
            ? "0 10px 24px rgba(37, 99, 235, 0.16)"
            : "0 4px 12px rgba(2, 6, 23, 0.08)",
        transition: "transform 0.15s ease, border-color 0.15s ease",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color:
              branch === "center"
                ? "#60a5fa"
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
              fontSize: 10,
              fontWeight: 800,
              padding: "2px 7px",
              borderRadius: 999,
              background: "#f59e0b",
              color: "#0f172a",
            }}
          >
            Linaje común
          </span>
        ) : (
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              padding: "1px 6px",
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
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <img
              src={imgSrc}
              alt={resolvedAve.nombre}
              onError={(e) => {
                e.currentTarget.src = makeBirdSvgDataUrl(resolvedAve.plumaje, resolvedAve.sexo);
              }}
              style={{
                width: branch === "center" ? 48 : 40,
                height: branch === "center" ? 48 : 40,
                borderRadius: 11,
                objectFit: "cover",
                border: `1.5px solid ${isCommonAncestor ? "#f59e0b" : accentColor}`,
                background: bg,
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: branch === "center" ? 15 : 13,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                #{resolvedAve.placa} · {resolvedAve.nombre}
              </div>
              <div style={{ fontSize: 11, color: muted, display: "flex", flexWrap: "wrap", gap: 6, marginTop: 2 }}>
                <span>{resolvedAve.plumaje}</span>
                <span>·</span>
                <strong style={{ color: text }}>{rec ? rec.textoCorto : "0V-0D-0T"}</strong>
                {resolvedAve.estado && (
                  <>
                    <span>·</span>
                    <span>{resolvedAve.estado}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {!isCenter && (
            <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFocusAve?.(resolvedAve.id);
                }}
                style={{
                  flex: 1,
                  padding: "5px 8px",
                  borderRadius: 8,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: muted,
                  fontSize: 11,
                  fontWeight: 700,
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
                  padding: "5px 8px",
                  borderRadius: 8,
                  border: `1px solid ${border}`,
                  background: bg,
                  color: text,
                  fontSize: 11,
                  fontWeight: 700,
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
            padding: "12px 6px",
            fontSize: 12,
            color: muted,
            textAlign: "center",
            border: `1px dashed ${border}`,
            borderRadius: 10,
            background: bg,
          }}
        >
          {aveIdFallback ? `Ancestro #${aveIdFallback} (externo)` : "Sin ancestro registrado"}
        </div>
      )}
    </div>
  );
}

function TreeConnector({
  columns = 2,
  color = "#475569",
  highlight = false,
}) {
  const stroke = highlight ? "#f59e0b" : color;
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
  const consColor = consPct >= 25 ? "#ef4444" : consPct > 0 ? "#f59e0b" : "#22c55e";
  const commonIds = new Set((currentCons?.commonAncestors || []).map((a) => a.id));
  const { fullSiblings, halfSiblings, children } = getSiblingsAndChildren(currentAve, aves);

  const compareAve = compareTargetId ? avesMap.get(compareTargetId) : null;
  const compareCons = compareAve
    ? calculateConsanguinidad({ id: "cmp", padreId: currentAve.id, madreId: compareAve.id }, avesMap)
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
        borderRadius: 16,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        boxShadow: "0 10px 26px rgba(2, 6, 23, 0.12)",
      }}
    >
      {/* Cabecera visual del linaje */}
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
            <span style={{ fontWeight: 900, fontSize: 17, letterSpacing: "-0.01em" }}>
              Árbol Genealógico y Parentesco
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                padding: "3px 9px",
                borderRadius: 999,
                background: bg,
                border: `1px solid ${consColor}`,
                color: consColor,
              }}
            >
              Consanguinidad {consPct}%
            </span>
          </div>
          <div style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            Toca cualquier ancestro para centrar el árbol · Azul: rama paterna · Rosa: rama materna
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {currentAve.id !== rootAve?.id && (
            <button
              type="button"
              onClick={() => setFocusedId(rootAve.id)}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                border: "none",
                background: "#2563eb",
                color: "#fff",
                fontWeight: 700,
                fontSize: 12,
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
                padding: "6px 12px",
                borderRadius: 8,
                border: `1px solid ${editingLineage ? "#2563eb" : border}`,
                background: editingLineage ? "rgba(37, 99, 235, 0.15)" : bg,
                color: text,
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {editingLineage ? "Cerrar padres" : "Asignar padres"}
            </button>
          )}
        </div>
      </div>

      {/* Selector rápido de padres */}
      {editingLineage && canEdit && typeof onUpdateParents === "function" && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: bg,
            border: "1px solid rgba(59, 130, 246, 0.45)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 10,
          }}
        >
          <label style={{ fontSize: 11, fontWeight: 800, color: "#818cf8" }}>
            PADRE DE #{currentAve.placa}
            <select
              value={currentAve.padreId || ""}
              onChange={(e) => onUpdateParents(currentAve.id, { padreId: e.target.value })}
              style={{
                width: "100%",
                marginTop: 5,
                padding: "8px 10px",
                borderRadius: 8,
                border: `1px solid ${border}`,
                background: cardBg,
                color: text,
                fontSize: 12,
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

          <label style={{ fontSize: 11, fontWeight: 800, color: "#f472b6" }}>
            MADRE DE #{currentAve.placa}
            <select
              value={currentAve.madreId || ""}
              onChange={(e) => onUpdateParents(currentAve.id, { madreId: e.target.value })}
              style={{
                width: "100%",
                marginTop: 5,
                padding: "8px 10px",
                borderRadius: 8,
                border: `1px solid ${border}`,
                background: cardBg,
                color: text,
                fontSize: 12,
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

      {/* Generación 1: Abuelos */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
        <PedigreeNodeCard roleLabel="Abuelo Paterno" ave={abueloPaterno} aveIdFallback={padre?.padreId} avesMap={avesMap} branch="paternal" isCommonAncestor={commonIds.has(padre?.padreId)} border={border} cardBg={cardBg} bg={bg} text={text} muted={muted} onFocusAve={setFocusedId} onOpenFicha={onSelectFicha} />
        <PedigreeNodeCard roleLabel="Abuela Paterna" ave={abuelaPaterna} aveIdFallback={padre?.madreId} avesMap={avesMap} branch="paternal" isCommonAncestor={commonIds.has(padre?.madreId)} border={border} cardBg={cardBg} bg={bg} text={text} muted={muted} onFocusAve={setFocusedId} onOpenFicha={onSelectFicha} />
        <PedigreeNodeCard roleLabel="Abuelo Materno" ave={abueloMaterno} aveIdFallback={madre?.padreId} avesMap={avesMap} branch="maternal" isCommonAncestor={commonIds.has(madre?.padreId)} border={border} cardBg={cardBg} bg={bg} text={text} muted={muted} onFocusAve={setFocusedId} onOpenFicha={onSelectFicha} />
        <PedigreeNodeCard roleLabel="Abuela Materna" ave={abuelaMaterna} aveIdFallback={madre?.madreId} avesMap={avesMap} branch="maternal" isCommonAncestor={commonIds.has(madre?.madreId)} border={border} cardBg={cardBg} bg={bg} text={text} muted={muted} onFocusAve={setFocusedId} onOpenFicha={onSelectFicha} />
      </div>

      <TreeConnector columns={4} highlight={consPct > 0} />

      {/* Generación 2: Padres */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
        <PedigreeNodeCard roleLabel="Padre" ave={padre} aveIdFallback={currentAve.padreId} avesMap={avesMap} branch="paternal" isCommonAncestor={commonIds.has(currentAve.padreId)} border={border} cardBg={cardBg} bg={bg} text={text} muted={muted} onFocusAve={setFocusedId} onOpenFicha={onSelectFicha} />
        <PedigreeNodeCard roleLabel="Madre" ave={madre} aveIdFallback={currentAve.madreId} avesMap={avesMap} branch="maternal" isCommonAncestor={commonIds.has(currentAve.madreId)} border={border} cardBg={cardBg} bg={bg} text={text} muted={muted} onFocusAve={setFocusedId} onOpenFicha={onSelectFicha} />
      </div>

      <TreeConnector columns={2} highlight={consPct > 0} />

      {/* Generación 3: Ave en foco */}
      <PedigreeNodeCard roleLabel="Ave Seleccionada" ave={currentAve} avesMap={avesMap} branch="center" border={border} cardBg={cardBg} bg={bg} text={text} muted={muted} onOpenFicha={onSelectFicha} />

      {/* Parentesco lateral: Hermanos e Hijos */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, marginTop: 4 }}>
        <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}` }}>
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 6 }}>
            Hermanos ({fullSiblings.length + halfSiblings.length})
          </div>
          {fullSiblings.length === 0 && halfSiblings.length === 0 ? (
            <div style={{ fontSize: 12, color: muted }}>Sin hermanos registrados en el plantel.</div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {fullSiblings.map((h) => (
                <button key={h.id} type="button" onClick={() => onSelectFicha(h.id)} style={{ padding: "5px 9px", borderRadius: 8, border: "1px solid #3b82f6", background: cardBg, color: text, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                  #{h.placa} {h.nombre} · Entero
                </button>
              ))}
              {halfSiblings.map((h) => (
                <button key={h.id} type="button" onClick={() => onSelectFicha(h.id)} style={{ padding: "5px 9px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                  #{h.placa} {h.nombre} · Medio
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: 12, borderRadius: 12, background: bg, border: `1px solid ${border}` }}>
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 6 }}>
            Descendencia / Hijos ({children.length})
          </div>
          {children.length === 0 ? (
            <div style={{ fontSize: 12, color: muted }}>Sin crías registradas aún.</div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {children.map((c) => (
                <button key={c.id} type="button" onClick={() => onSelectFicha(c.id)} style={{ padding: "5px 9px", borderRadius: 8, border: `1px solid ${border}`, background: cardBg, color: text, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                  #{c.placa} {c.nombre}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Simulador rápido de parentesco con otra ave */}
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
