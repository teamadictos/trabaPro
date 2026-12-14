import React, { useMemo, useState } from "react";

const PALETTE = {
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

const INITIAL_ROOSTERS = [
  {
    id: "g-1",
    plate: "PLACA #A-408",
    undefeated: true,
    statusLabel: "ACTIVO · TORNEO",
    lineage: "Kelso × Sweater",
    weightLb: 4.2,
    photo:
      "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=900&q=80",
    wins: 8,
    losses: 1,
    draws: 0,
    avgDuration: "03:48",
    lastFight: "Torneo Regional · Victoria (03:12)",
  },
  {
    id: "g-2",
    plate: "PLACA #B-119",
    undefeated: false,
    statusLabel: "EN CUIDO",
    lineage: "Roundhead × Hatch",
    weightLb: 4.05,
    photo:
      "https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=900&q=80",
    wins: 5,
    losses: 2,
    draws: 1,
    avgDuration: "04:15",
    lastFight: "Copa del Norte · Derrota (05:04)",
  },
];

export default function TrabaPro() {
  const [roosters, setRoosters] = useState(INITIAL_ROOSTERS);
  const [selectedId, setSelectedId] = useState(INITIAL_ROOSTERS[0].id);
  const [modalOpen, setModalOpen] = useState(false);
  const [outcome, setOutcome] = useState("win");
  const [duration, setDuration] = useState("03:30");
  const [newWeight, setNewWeight] = useState("");
  const [tournamentName, setTournamentName] = useState("Torneo Oficial");

  const activeRooster = useMemo(
    () => roosters.find((r) => r.id === selectedId) || roosters[0],
    [roosters, selectedId]
  );

  const winRate = useMemo(() => {
    const total =
      activeRooster.wins + activeRooster.losses + activeRooster.draws;
    if (!total) return "0.0%";
    return `${((activeRooster.wins / total) * 100).toFixed(1)}%`;
  }, [activeRooster]);

  const handleRegisterFight = (e) => {
    e.preventDefault();
    setRoosters((prev) =>
      prev.map((r) => {
        if (r.id !== activeRooster.id) return r;
        const wins = outcome === "win" ? r.wins + 1 : r.wins;
        const losses = outcome === "loss" ? r.losses + 1 : r.losses;
        const draws = outcome === "draw" ? r.draws + 1 : r.draws;
        const parsedWeight = parseFloat(newWeight);
        const weightLb =
          !Number.isNaN(parsedWeight) && parsedWeight > 0
            ? parsedWeight
            : r.weightLb;
        const outcomeLabel =
          outcome === "win"
            ? "Victoria"
            : outcome === "loss"
            ? "Derrota"
            : "Tabla";

        return {
          ...r,
          wins,
          losses,
          draws,
          weightLb,
          undefeated: losses === 0 && draws === 0 && wins > 0,
          avgDuration: duration || r.avgDuration,
          lastFight: `${tournamentName || "Pelea"} · ${outcomeLabel} (${
            duration || r.avgDuration
          })`,
        };
      })
    );
    setNewWeight("");
    setModalOpen(false);
  };

  const styles = {
    screen: {
      minHeight: "100vh",
      backgroundColor: PALETTE.bgCanvas,
      color: PALETTE.textPrimary,
      fontFamily:
        "'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, sans-serif",
      padding: "16px 16px 96px",
      maxWidth: "480px",
      margin: "0 auto",
      boxSizing: "border-box",
    },
    tabular: {
      fontVariantNumeric: "tabular-nums",
      fontFeatureSettings: '"tnum" 1, "lnum" 1',
    },
    header: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "16px",
      gap: "12px",
    },
    trabaTitle: {
      margin: 0,
      fontSize: "18px",
      fontWeight: 700,
      color: PALETTE.textPrimary,
      letterSpacing: "0.02em",
    },
    statusRow: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginTop: "4px",
      fontSize: "15px",
      color: PALETTE.textSecondary,
    },
    statusDot: {
      width: "10px",
      height: "10px",
      borderRadius: "999px",
      backgroundColor: PALETTE.statusWin,
      display: "inline-block",
    },
    switcher: {
      display: "flex",
      gap: "8px",
      marginBottom: "16px",
      overflowX: "auto",
    },
    chip: (active) => ({
      backgroundColor: active ? PALETTE.bgSurface : "transparent",
      color: active ? PALETTE.accentGold : PALETTE.textSecondary,
      border: `1px solid ${
        active ? PALETTE.accentGold : PALETTE.borderSubtle
      }`,
      borderRadius: "12px",
      padding: "10px 14px",
      fontSize: "15px",
      fontWeight: 600,
      cursor: "pointer",
      whiteSpace: "nowrap",
    }),
    card: {
      backgroundColor: PALETTE.bgSurface,
      borderRadius: "12px",
      border: `1px solid ${PALETTE.borderSubtle}`,
      overflow: "hidden",
      marginBottom: "14px",
    },
    heroImgWrap: {
      position: "relative",
      width: "100%",
      height: "210px",
      backgroundColor: "#1B1B20",
    },
    heroImg: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      display: "block",
    },
    heroOverlay: {
      position: "absolute",
      inset: 0,
      background:
        "linear-gradient(180deg, rgba(18,18,18,0.15) 0%, rgba(18,18,18,0.88) 100%)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "14px",
    },
    badgeRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "8px",
    },
    goldBadge: {
      backgroundColor: "rgba(212, 175, 55, 0.16)",
      color: PALETTE.accentGold,
      border: `1px solid ${PALETTE.accentGold}`,
      borderRadius: "999px",
      padding: "4px 10px",
      fontSize: "15px",
      fontWeight: 700,
    },
    activePill: {
      backgroundColor: "rgba(18, 18, 18, 0.78)",
      color: PALETTE.textPrimary,
      border: `1px solid ${PALETTE.borderSubtle}`,
      borderRadius: "999px",
      padding: "4px 10px",
      fontSize: "15px",
      fontWeight: 600,
    },
    heroBody: {
      padding: "16px",
    },
    plateText: {
      fontSize: "17px",
      fontWeight: 700,
      color: PALETTE.accentGold,
      marginBottom: "6px",
    },
    lineageText: {
      fontSize: "15px",
      fontWeight: 500,
      color: PALETTE.textSecondary,
      marginBottom: "14px",
    },
    metricsRow: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "12px",
      paddingTop: "12px",
      borderTop: `1px solid ${PALETTE.borderSubtle}`,
    },
    criticalLabel: {
      fontSize: "15px",
      color: PALETTE.textSecondary,
      display: "block",
      marginBottom: "2px",
    },
    criticalValue: {
      fontSize: "18px",
      fontWeight: 700,
      color: PALETTE.textPrimary,
    },
    grid2x2: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "12px",
      marginBottom: "14px",
    },
    statCard: {
      backgroundColor: PALETTE.bgSurface,
      borderRadius: "12px",
      border: `1px solid ${PALETTE.borderSubtle}`,
      padding: "14px",
    },
    statHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      fontSize: "15px",
      color: PALETTE.textSecondary,
      marginBottom: "8px",
    },
    statNum: (color) => ({
      fontSize: "22px",
      fontWeight: 700,
      color,
    }),
    ctaBar: {
      position: "fixed",
      left: 0,
      right: 0,
      bottom: 0,
      padding: "12px 16px 18px",
      backgroundColor: "rgba(18, 18, 18, 0.94)",
      borderTop: `1px solid ${PALETTE.borderSubtle}`,
      display: "flex",
      justifyContent: "center",
    },
    primaryBtn: {
      width: "100%",
      maxWidth: "448px",
      minHeight: "52px",
      backgroundColor: PALETTE.brandPrimary,
      color: PALETTE.textPrimary,
      border: "none",
      borderRadius: "12px",
      fontSize: "16px",
      fontWeight: 700,
      cursor: "pointer",
    },
    modalBackdrop: {
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0, 0, 0, 0.75)",
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "center",
      zIndex: 30,
    },
    modalSheet: {
      width: "100%",
      maxWidth: "480px",
      backgroundColor: PALETTE.bgSurface,
      borderTopLeftRadius: "16px",
      borderTopRightRadius: "16px",
      border: `1px solid ${PALETTE.borderSubtle}`,
      padding: "20px 16px 28px",
      boxSizing: "border-box",
    },
    field: {
      marginBottom: "14px",
    },
    input: {
      width: "100%",
      minHeight: "46px",
      backgroundColor: PALETTE.bgCanvas,
      color: PALETTE.textPrimary,
      border: `1px solid ${PALETTE.borderSubtle}`,
      borderRadius: "10px",
      padding: "10px 12px",
      fontSize: "15px",
      boxSizing: "border-box",
      marginTop: "6px",
    },
  };

  return (
    <div style={styles.screen}>
      {/* Encabezado limpio */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.trabaTitle}>TRABA SAN MIGUEL</h1>
          <div style={styles.statusRow}>
            <span style={styles.statusDot} />
            <span>Temporada Activa · En línea</span>
          </div>
        </div>
        <span
          style={{
            ...styles.tabular,
            fontSize: "15px",
            fontWeight: 600,
            color: PALETTE.accentGold,
          }}
        >
          {roosters.length} Gallos
        </span>
      </header>

      {/* Selector rápido de ejemplar */}
      <div style={styles.switcher}>
        {roosters.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setSelectedId(r.id)}
            style={{
              ...styles.chip(r.id === activeRooster.id),
              ...styles.tabular,
            }}
          >
            {r.plate}
          </button>
        ))}
      </div>

      {/* Tarjeta destacada del ejemplar */}
      <section style={styles.card} aria-label="Perfil de ejemplar">
        <div style={styles.heroImgWrap}>
          <img
            src={activeRooster.photo}
            alt={activeRooster.plate}
            style={styles.heroImg}
          />
          <div style={styles.heroOverlay}>
            <div style={styles.badgeRow}>
              {activeRooster.undefeated ? (
                <span style={styles.goldBadge}>★ INVICTO</span>
              ) : (
                <span />
              )}
              <span style={styles.activePill}>{activeRooster.statusLabel}</span>
            </div>
          </div>
        </div>

        <div style={styles.heroBody}>
          <div style={{ ...styles.plateText, ...styles.tabular }}>
            {activeRooster.plate}
          </div>
          <div style={styles.lineageText}>
            Línea genética: {activeRooster.lineage}
          </div>

          <div style={styles.metricsRow}>
            <div>
              <span style={styles.criticalLabel}>Peso actual</span>
              <span style={{ ...styles.criticalValue, ...styles.tabular }}>
                {activeRooster.weightLb.toFixed(2)} lb
              </span>
            </div>
            <div>
              <span style={styles.criticalLabel}>% Victorias</span>
              <span
                style={{
                  ...styles.criticalValue,
                  ...styles.tabular,
                  color: PALETTE.statusWin,
                }}
              >
                {winRate}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Cuadrícula 2x2 de estadísticas rápidas */}
      <section style={styles.grid2x2} aria-label="Estadísticas rápidas">
        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span>Ganadas</span>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                backgroundColor: PALETTE.statusWin,
              }}
            />
          </div>
          <div
            style={{ ...styles.statNum(PALETTE.statusWin), ...styles.tabular }}
          >
            {activeRooster.wins}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span>Perdidas</span>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                backgroundColor: PALETTE.statusLoss,
              }}
            />
          </div>
          <div
            style={{ ...styles.statNum(PALETTE.statusLoss), ...styles.tabular }}
          >
            {activeRooster.losses}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span>Tablas</span>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                backgroundColor: PALETTE.statusDraw,
              }}
            />
          </div>
          <div
            style={{ ...styles.statNum(PALETTE.textPrimary), ...styles.tabular }}
          >
            {activeRooster.draws}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span>Tiempo prom.</span>
          </div>
          <div
            style={{
              ...styles.statNum(PALETTE.textPrimary),
              ...styles.tabular,
            }}
          >
            {activeRooster.avgDuration}
          </div>
        </div>
      </section>

      {/* Último combate */}
      <div
        style={{
          ...styles.statCard,
          ...styles.tabular,
          fontSize: "15px",
          color: PALETTE.textSecondary,
        }}
      >
        <strong style={{ color: PALETTE.textPrimary }}>Última pelea:</strong>{" "}
        {activeRooster.lastFight}
      </div>

      {/* Botón de acción principal en rojo carmesí */}
      <div style={styles.ctaBar}>
        <button
          type="button"
          style={styles.primaryBtn}
          onClick={() => setModalOpen(true)}
        >
          + Registrar Nueva Pelea
        </button>
      </div>

      {/* Modal rápido de registro */}
      {modalOpen && (
        <div
          style={styles.modalBackdrop}
          onClick={() => setModalOpen(false)}
        >
          <form
            style={styles.modalSheet}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleRegisterFight}
          >
            <h2
              style={{
                margin: "0 0 14px",
                fontSize: "18px",
                color: PALETTE.textPrimary,
              }}
            >
              Registrar Pelea · {activeRooster.plate}
            </h2>

            <div style={styles.field}>
              <label style={{ fontSize: "15px", color: PALETTE.textSecondary }}>
                Resultado
              </label>
              <select
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                style={styles.input}
              >
                <option value="win">Victoria (#2E7D32)</option>
                <option value="loss">Derrota (#EF5350)</option>
                <option value="draw">Tabla</option>
              </select>
            </div>

            <div style={styles.field}>
              <label style={{ fontSize: "15px", color: PALETTE.textSecondary }}>
                Duración (MM:SS)
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                style={{ ...styles.input, ...styles.tabular }}
                placeholder="03:45"
              />
            </div>

            <div style={styles.field}>
              <label style={{ fontSize: "15px", color: PALETTE.textSecondary }}>
                Peso actual (lb) — opcional
              </label>
              <input
                type="number"
                step="0.01"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                style={{ ...styles.input, ...styles.tabular }}
                placeholder={activeRooster.weightLb.toFixed(2)}
              />
            </div>

            <div style={styles.field}>
              <label style={{ fontSize: "15px", color: PALETTE.textSecondary }}>
                Torneo / Cancha
              </label>
              <input
                type="text"
                value={tournamentName}
                onChange={(e) => setTournamentName(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "18px" }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{
                  flex: 1,
                  minHeight: "48px",
                  borderRadius: "12px",
                  border: `1px solid ${PALETTE.borderSubtle}`,
                  backgroundColor: "transparent",
                  color: PALETTE.textSecondary,
                  fontSize: "15px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{
                  ...styles.primaryBtn,
                  flex: 2,
                  minHeight: "48px",
                }}
              >
                Guardar Resultado
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
