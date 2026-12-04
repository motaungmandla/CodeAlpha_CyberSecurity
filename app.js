// =====================================================================
// DIGITAL TRADE PASSPORT SANDBOX v4.0 — PROGRAMMABLE SETTLEMENT ENGINE
// =====================================================================

/* =====================================================================
   MODULE 1: CORE CONFIGURATION & STATE
   ===================================================================== */
const ORIGINS = {
  rustenburg: { name: "Rustenburg Chrome Mine", shortName: "Rustenburg", commodity: "Chrome Ore (Cr₂O₃)", gradeUnit: "% Cr₂O₃", baseGrade: 42.5, baseMoisture: 4.2, density: 3.12, mineSecretCostPerTon: 48.20, latBase: -25.67, lonBase: 27.24 },
  steelpoort: { name: "Steelpoort Eastern Limb", shortName: "Steelpoort", commodity: "High-Grade Chrome", gradeUnit: "% Cr₂O₃", baseGrade: 44.0, baseMoisture: 3.8, density: 3.18, mineSecretCostPerTon: 51.40, latBase: -24.73, lonBase: 30.19 },
  sishen: { name: "Sishen Iron Ore Mine", shortName: "Sishen", commodity: "Hematite Iron Ore", gradeUnit: "% Fe", baseGrade: 64.5, baseMoisture: 2.1, density: 3.65, mineSecretCostPerTon: 39.80, latBase: -27.78, lonBase: 22.98 }
};

const DESTINATIONS = {
  richards_bay: { name: "Richards Bay Bulk Terminal", shortName: "Richards Bay", distanceKm: 680, waypoints: [ { id: "mine", name: "Origin Weighbridge", pos: 6 }, { id: "sgs", name: "SGS Assay & Seal Gate", pos: 18 }, { id: "deadzone", name: "Mpumalanga Dead Zone", pos: 38, isDeadZone: true }, { id: "yard", name: "Ermelo Junction / Yard", pos: 60, isRailYard: true }, { id: "pongola", name: "KZN Corridor Relay", pos: 80 }, { id: "port", name: "Richards Bay Port", pos: 95 } ] },
  maputo: { name: "Port of Maputo (N4 Corridor)", shortName: "Maputo Port", distanceKm: 540, waypoints: [ { id: "mine", name: "Origin Weighbridge", pos: 6 }, { id: "sgs", name: "SGS Assay & Seal Gate", pos: 18 }, { id: "deadzone", name: "Elands Valley Dead Zone", pos: 40, isDeadZone: true }, { id: "yard", name: "Komatipoort Yard / Border", pos: 64, isRailYard: true }, { id: "ressano", name: "Ressano Garcia Gate", pos: 80 }, { id: "port", name: "Maputo Bulk Terminal", pos: 95 } ] },
  durban: { name: "Durban Maydon Wharf", shortName: "Durban Port", distanceKm: 640, waypoints: [ { id: "mine", name: "Origin Weighbridge", pos: 6 }, { id: "sgs", name: "SGS Assay & Seal Gate", pos: 18 }, { id: "deadzone", name: "Drakensberg Dead Zone", pos: 42, isDeadZone: true }, { id: "yard", name: "Ladysmith Rail Yard", pos: 62, isRailYard: true }, { id: "pmb", name: "Pietermaritzburg Hub", pos: 80 }, { id: "port", name: "Durban Terminal", pos: 95 } ] },
  johannesburg: { name: "City Deep Inland Dry Port", shortName: "City Deep", distanceKm: 135, waypoints: [ { id: "mine", name: "Origin Weighbridge", pos: 6 }, { id: "sgs", name: "SGS Assay & Seal Gate", pos: 22 }, { id: "deadzone", name: "Magaliesberg Dead Zone", pos: 45, isDeadZone: true }, { id: "yard", name: "Kaserne Marshaling Yard", pos: 68, isRailYard: true }, { id: "gate", name: "Terminal Entry Gate", pos: 84 }, { id: "port", name: "City Deep Container Depot", pos: 95 } ] }
};

const MODES = {
  truck: { label: "Road Freight (10 Tractors + 10 Coupled Trailers)", shortLabel: "Road Convoy", vehicleIcon: "🚛", unitCount: 10, headPrefix: "TRK", unitPrefix: "TRL", baseTon: 34.0, maxTrancheUsd: 50000, freightUsd: 4500 },
  rail: { label: "Heavy Rail (2 Locomotives + 40 Bulk Wagons)", shortLabel: "Heavy Rail Consist", vehicleIcon: "🚂", unitCount: 40, headPrefix: "LOCO", unitPrefix: "WGN", baseTon: 82.0, maxTrancheUsd: 12500, freightUsd: 1125 }
};

const DRIVERS = [ "T. Mokoena (KYC#8841)", "S. Ndlovu (KYC#8842)", "K. Molefe (KYC#8843)", "P. Khumalo (KYC#8844)", "J. van Wyk (KYC#8845)", "M. Sithole (KYC#8846)", "L. Phiri (KYC#8847)", "B. Dlamini (KYC#8848)", "R. Naidoo (KYC#8849)", "D. Jacobs (KYC#8850)" ];

// COMMERCIAL PRICING ENGINE CONSTANTS
const COMMERCIAL = {
  offtakeBasePrice: 265.00,
  benchmarkGrade: 42.5,
  gradeBonusPerPct: 6.00,
  gradePenaltyPerPct: 8.00,
  rejectionFloor: 40.0,
  spotIndexPrice: 272.50, // Simulated live Mysteel price
};

const ROLE_PERMISSIONS = {
  all: { allowedTabs: ['simulation', 'mine', 'surveyor', 'carrier', 'buyer', 'bank', 'insurance', 'admin'], canSeeMineCost: true, canSeeBankFee: true },
  mine: { allowedTabs: ['simulation', 'mine'], canSeeMineCost: true, canSeeBankFee: false },
  surveyor: { allowedTabs: ['simulation', 'surveyor'], canSeeMineCost: false, canSeeBankFee: false },
  carrier: { allowedTabs: ['simulation', 'carrier'], canSeeMineCost: false, canSeeBankFee: false },
  buyer: { allowedTabs: ['simulation', 'buyer'], canSeeMineCost: false, canSeeBankFee: false },
  bank: { allowedTabs: ['simulation', 'bank'], canSeeMineCost: false, canSeeBankFee: true },
  insurance: { allowedTabs: ['simulation', 'insurance'], canSeeMineCost: false, canSeeBankFee: false },
  admin: { allowedTabs: ['simulation', 'admin'], canSeeMineCost: true, canSeeBankFee: true }
};

const ROLE_TOKENS = {
  all: { token: "0xDEMO...OMNI", scope: "SIMULATED_FULL_AUDIT" },
  mine: { token: "0xDEMO...MINE", scope: "SIMULATED_STAGE1_DRAFT" },
  surveyor: { token: "0xDEMO...SGS7", scope: "SIMULATED_ORACLE_GATE" },
  carrier: { token: "0xDEMO...3PL9", scope: "SIMULATED_KYC_GPS" },
  buyer: { token: "0xDEMO...PORT", scope: "SIMULATED_DEST_ORACLE" },
  bank: { token: "0xDEMO...FNB2", scope: "SIMULATED_MULTISIG" },
  insurance: { token: "0xDEMO...SANT", scope: "SIMULATED_RISK_CLAIM" },
  admin: { token: "0xDEMO...ADMN", scope: "SIMULATED_GOVERNANCE" }
};

let state = {
  running: false, step: 0, speedMs: 450,
  originKey: "rustenburg", destKey: "richards_bay", modeKey: "truck", pricingKey: "offtake",
  activeRole: "all", zeroTrustMask: true, soundEnabled: true,
  surveyorSigned: false, inDeadZone: false, offlineBufferedPackets: 0, railShuntAuthorized: false,
  carrierCleanStreak: 9, // Starts at 9 to demonstrate 10/10 rebate
  units: [], alerts: [], auditLog: [], custodyEvents: [], disputes: [], emails: [],
  mapInitialized: false
};

let timer = null;
let audioCtx = null;

/* =====================================================================
   MODULE 2: UTILITIES & SECURITY SIMULATION
   ===================================================================== */
function initAudio() { if (!audioCtx) { const AudioContext = window.AudioContext || window.webkitAudioContext; if (AudioContext) audioCtx = new AudioContext(); } }
function playTone(freq = 520, duration = 0.08, type = "sine", vol = 0.05) { if (!state.soundEnabled) return; try { initAudio(); if (!audioCtx) return; if (audioCtx.state === "suspended") audioCtx.resume(); const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain(); osc.type = type; osc.frequency.value = freq; gain.gain.value = vol; osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + duration); } catch (e) {} }
function playAlertSound() { playTone(220, 0.14, "sawtooth", 0.08); setTimeout(() => playTone(165, 0.22, "sawtooth", 0.09), 150); }
function playSuccessSound() { playTone(587.33, 0.09, "triangle", 0.06); setTimeout(() => playTone(880, 0.14, "triangle", 0.06), 100); }

// ISSUE 1 FIX: Renamed and using crypto.getRandomValues to clearly separate from real cryptography
function simulateLedgerSignature(seed) {
  const array = new Uint8Array(16);
  window.crypto.getRandomValues(array);
  const hex = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  const seedStr = seed.replace(/[^a-zA-Z0-9]/g, '').substring(0, 8).toLowerCase();
  return `0xSIM_${seedStr}_${hex}`;
}

function nowTime() { return new Date().toLocaleTimeString("en-ZA", { hour12: false }); }
function getOrigin() { return ORIGINS[state.originKey]; }
function getDest() { return DESTINATIONS[state.destKey]; }
function getMode() { return MODES[state.modeKey]; }

function isUnitActive(u) { return !u.tampered && u.escrowStatus !== "SETTLED_PARTIAL" && u.status !== "settled"; }

/* =====================================================================
   MODULE 3: DRY TONNAGE & COMMERCIAL PRICING ENGINE
   ===================================================================== */
// ISSUE 3 FIX: Real math for settlement
function calculateCommercialSettlement(wmt, moisturePct, grade, pricingMode) {
  // 1. Dry Tonnage Engine
  const dmt = wmt * (1 - (moisturePct / 100));
  
  // 2. Commercial Pricing Engine
  const isOfftake = pricingMode === "offtake";
  const basePrice = isOfftake ? COMMERCIAL.offtakeBasePrice : COMMERCIAL.spotIndexPrice;
  
  let gradeAdjustment = 0;
  let adjustmentLabel = "Clean (On Spec)";
  let isRejection = false;

  if (grade > COMMERCIAL.benchmarkGrade) {
    const diff = grade - COMMERCIAL.benchmarkGrade;
    gradeAdjustment = diff * COMMERCIAL.gradeBonusPerPct;
    adjustmentLabel = `Bonus (+${diff.toFixed(1)}% @ $${COMMERCIAL.gradeBonusPerPct}/1%)`;
  } else if (grade < COMMERCIAL.benchmarkGrade) {
    const diff = COMMERCIAL.benchmarkGrade - grade;
    gradeAdjustment = -(diff * COMMERCIAL.gradePenaltyPerPct);
    adjustmentLabel = `Penalty (-${diff.toFixed(1)}% @ $${COMMERCIAL.gradePenaltyPerPct}/1%)`;
    if (grade < COMMERCIAL.rejectionFloor) {
      isRejection = true;
      adjustmentLabel = `REJECTION FLOOR BREACHED (<${COMMERCIAL.rejectionFloor}%)`;
    }
  }

  const finalPrice = basePrice + gradeAdjustment;
  const totalPayout = finalPrice * dmt;

  return { dmt, basePrice, gradeAdjustment, adjustmentLabel, finalPrice, totalPayout, isRejection };
}

/* =====================================================================
   MODULE 4: ZERO-TRUST OPERATIONS & RBAC
   ===================================================================== */
function enforceRBAC(role) {
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return;

  document.querySelectorAll(".tab-btn").forEach(btn => {
    const tabId = btn.dataset.tab;
    if (tabId === "docs") return;
    if (perms.allowedTabs.includes(tabId)) btn.classList.remove("hidden-rbac");
    else btn.classList.add("hidden-rbac");
  });

  const activeTabBtn = document.querySelector(".tab-btn.active");
  if (activeTabBtn && !perms.allowedTabs.includes(activeTabBtn.dataset.tab) && activeTabBtn.dataset.tab !== "docs") {
    document.querySelector('.tab-btn[data-tab="simulation"]').click();
  }

  const tokenInfo = ROLE_TOKENS[role];
  document.getElementById("ssoSessionBadge").textContent = `Auth Token: ${tokenInfo.token} · Scope: ${tokenInfo.scope} · ZT-Mask: ${state.zeroTrustMask ? "ACTIVE" : "OFF"}`;
}

function buildUnits() {
  const o = getOrigin();
  const m = getMode();
  state.units = Array.from({ length: m.unitCount }, (_, i) => {
    const idx = i + 1;
    const pad = String(idx).padStart(2, "0");
    const headIdx = state.modeKey === "truck" ? idx : (idx <= 20 ? 1 : 2);
    const headId = `${m.headPrefix}-${String(headIdx).padStart(2, "0")}`;
    const unitId = `${m.unitPrefix}-${pad}`;
    const netWeight = +(m.baseTon + (Math.random() * 0.6 - 0.3)).toFixed(2);
    const grade = +(o.baseGrade + (Math.random() * 0.4 - 0.2)).toFixed(2);
    const moisture = +(o.baseMoisture + (Math.random() * 0.25 - 0.12)).toFixed(2);
    const driver = state.modeKey === "truck" ? DRIVERS[i % DRIVERS.length] : `Transnet Crew #${headIdx}`;

    // Initial settlement calculation
    const calc = calculateCommercialSettlement(netWeight, moisture, grade, state.pricingKey);

    return {
      index: idx, headId, unitId, driver, currentDriver: driver, passportId: `DTP-2026-${pad}`,
      status: "standby", tampered: false, faultResolved: false, faultType: null, faultReason: "",
      startWeight: netWeight, currentWeight: netWeight, startGrade: grade, currentGrade: grade,
      startMoisture: moisture, currentMoisture: moisture,
      triangulated: false, activeSealKey: `KEY-${pad}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`, activeSealIntact: true,
      heartbeatSec: 4, routeDeviationM: 0,
      maxTrancheUsd: m.maxTrancheUsd, freightUsd: m.freightUsd,
      calculatedPayoutUsd: calc.totalPayout, // Store the actual math!
      escrowStatus: "LOCKED", freightStatus: "LOCKED",
      multiSig: { buyer: false, insurer: false, bank: false },
      hash: simulateLedgerSignature(unitId),
      lat: +(o.latBase - i * 0.002).toFixed(4), lon: +(o.lonBase + i * 0.003).toFixed(4)
    };
  });

  const faultSel = document.getElementById("faultUnitSelect");
  if (faultSel) {
    faultSel.innerHTML = state.units.map(u => `<option value="${u.index}">${u.unitId}</option>`).join("");
  }
}

function formatCommercialSecret(value, roleField) {
  if (!state.zeroTrustMask || state.activeRole === "all" || state.activeRole === "admin") return value;
  const perms = ROLE_PERMISSIONS[state.activeRole];
  if (roleField === "mineCost" && perms.canSeeMineCost) return value;
  if (roleField === "bankFee" && perms.canSeeBankFee) return value;
  return `<span class="masked-secret" title="Masked by Zero-Trust RBAC Policy">████████ [ZT-MASKED]</span>`;
}

function logEvent(dept, action, detail, severity = "info") {
  const ts = nowTime();
  const entry = { ts, dept, action, detail, severity };
  state.auditLog.unshift(entry);
  state.custodyEvents.unshift(entry);

  const ticker = document.getElementById("crossDeptTicker");
  if (ticker) ticker.textContent = `[${ts}] ${dept} → ${action}: ${detail}`;

  const edgeFeed = document.getElementById("edgeFeed");
  if (edgeFeed) {
    if (state.auditLog.length === 1) edgeFeed.innerHTML = "";
    const color = severity === "danger" ? "text-red-400" : severity === "warn" ? "text-amber-400" : "text-emerald-400";
    const row = document.createElement("div");
    row.className = "py-1 border-b border-[#1f2a36]/50";
    row.innerHTML = `<span class="text-gray-500">[${ts}]</span> <span class="${color} font-semibold">${action}</span> · <span class="text-gray-300">${detail}</span>`;
    edgeFeed.prepend(row);
  }
}

function showBanner(msg, type = "info") {
  const banner = document.getElementById("notifyBanner");
  const text = document.getElementById("notifyText");
  if (!banner || !text) return;
  banner.classList.remove("hidden", "border-red-500/50", "bg-red-500/10", "text-red-200", "border-amber-500/50", "bg-amber-500/10", "text-amber-200", "border-emerald-500/50", "bg-emerald-500/10", "text-emerald-200");
  if (type === "danger") banner.classList.add("border-red-500/50", "bg-red-500/10", "text-red-200");
  else if (type === "warn") banner.classList.add("border-amber-500/50", "bg-amber-500/10", "text-amber-200");
  else banner.classList.add("border-emerald-500/50", "bg-emerald-500/10", "text-emerald-200");
  text.textContent = msg;
}

function dispatchIncidentEmail(unit, title, body) {
  const mail = { id: `MSG-${1000 + state.emails.length + 1}`, ts: nowTime(), to: "sgs-oracle@sgs.com; claims@santam.co.za; tradefinance@fnb.co.za; port-ops@transnet.net", subject: `[CRITICAL FREEZE] ${unit.passportId} (${unit.unitId}) — ${title}`, body };
  state.emails.unshift(mail);
  const badge = document.getElementById("emailBadge");
  if (badge) { badge.textContent = state.emails.length; badge.className = "badge badge-red"; }
}

/* =====================================================================
   MODULE 5: PHYSICAL TRUST & ANOMALY INJECTION
   ===================================================================== */
function triggerAnomaly(unitIdx, faultType) {
  const u = state.units.find(x => x.index === unitIdx);
  if (!u || u.tampered || u.escrowStatus === "SETTLED_PARTIAL" || u.status === "settled") return;

  u.tampered = true;
  u.faultResolved = false;
  u.faultType = faultType;
  u.status = "frozen";
  u.escrowStatus = "FROZEN";
  u.freightStatus = "FORFEITED";

  let title = ""; let reason = "";

  if (faultType === "theft") {
    u.currentWeight = +(u.startWeight - 2.40).toFixed(2);
    title = "Weight Skimming Detected (-2.40 t)";
    reason = `Load-cell telemetry dropped from ${u.startWeight}t to ${u.currentWeight}t.`;
  } else if (faultType === "moisture") {
    u.currentMoisture = +(u.startMoisture + 7.4).toFixed(2);
    title = "Water-Weight Fraud Detected";
    reason = `Neutron moisture spiked to ${u.currentMoisture}%. Dry ore replaced with water.`;
  } else if (faultType === "dilution") {
    u.currentGrade = 31.2; // Severe dilution
    title = "Rejection Floor Breach";
    reason = `XRF grade dropped to ${u.currentGrade}% (Below ${COMMERCIAL.rejectionFloor}% floor).`;
  } else if (faultType === "swap") {
    u.activeSealIntact = false;
    u.activeSealKey = "WIPED_BY_TAMPER";
    title = "Active Seal Broken";
    reason = `Kingpin circuit severed; key permanently wiped.`;
  } else if (faultType === "jamming") {
    u.heartbeatSec = 195;
    u.routeDeviationM = 1420;
    title = "GPS Jamming & Off-Corridor";
    reason = `Heartbeat timeout (195s) + 1420m diversion.`;
  }

  // Recalculate payout based on the new anomaly data
  const calc = calculateCommercialSettlement(u.currentWeight, u.currentMoisture, u.currentGrade, state.pricingKey);
  u.calculatedPayoutUsd = calc.totalPayout;
  u.faultReason = reason;
  u.hash = simulateLedgerSignature(u.unitId + faultType);

  state.alerts.unshift({ id: `ALT-${Date.now()}-${u.index}`, ts: nowTime(), unitIndex: u.index, unitId: u.unitId, passportId: u.passportId, title, reason, resolved: false });

  logEvent("Smart Escrow", "TRANCHE_FROZEN", `${u.unitId} frozen: ${title}. Other units unaffected.`, "danger");
  dispatchIncidentEmail(u, title, reason);
  showBanner(`🚨 ISOLATED FREEZE on ${u.unitId}: ${title}. Clean units continue!`, "danger");
  playAlertSound();
  renderAll();
}

function signMultiSig(unitIndex, roleKey) {
  const u = state.units.find(x => x.index === unitIndex);
  if (!u || !u.tampered) return;
  u.multiSig[roleKey] = true;
  logEvent(roleKey.toUpperCase(), "MULTISIG_APPROVED", `Signed partial settlement for ${u.unitId}`, "warn");
  playTone(660, 0.1, "sine", 0.06);

  if (u.multiSig.buyer && u.multiSig.insurer && u.multiSig.bank) {
    u.escrowStatus = "SETTLED_PARTIAL";
    u.status = "settled";
    u.tampered = false;
    u.faultResolved = true;
    u.freightStatus = "FORFEITED";
    const al = state.alerts.find(a => a.unitIndex === unitIndex);
    if (al) al.resolved = true;
    logEvent("Bank Smart Contract", "3_OF_3_EXECUTED", `Split payout executed for ${u.unitId}.`, "info");
    showBanner(`✅ 3-of-3 Multi-Sig completed for ${u.unitId}.`, "info");
    playSuccessSound();
  }
  renderAll();
}

function buyerRaiseStakedDispute() {
  const disputedIndices = new Set(state.disputes.map(d => d.unitIndex));
  const cleanUnit = state.units.find(u => !u.tampered && u.status !== "standby" && u.escrowStatus !== "SETTLED_PARTIAL" && !disputedIndices.has(u.index));
  if (!cleanUnit) { showBanner("No eligible undisputed unit available.", "warn"); return; }
  
  state.disputes.push({ unitIndex: cleanUnit.index, unitId: cleanUnit.unitId, buyerBondUsd: 5000, mineBondUsd: 5000, status: "PENDING_SGS", verdict: null });
  logEvent("Dispute", "STAKED_DISPUTE_FILED", `Dual $5k bonds locked on ${cleanUnit.unitId}.`, "warn");
  showBanner(`⚖️ Dual $5k arbitration bonds locked on ${cleanUnit.unitId}.`, "warn");
  renderAll();
}

function resolveDisputeBySurveyor(unitIndex, upholdClean) {
  const d = state.disputes.find(x => x.unitIndex === unitIndex);
  const u = state.units.find(x => x.index === unitIndex);
  if (!d || !u) return;
  if (u.tampered) { showBanner(`Unit is tampered. Requires 3-of-3 multi-sig.`, "warn"); return; }
  
  d.status = "RESOLVED";
  d.verdict = upholdClean ? "UPHELD_CLEAN (Buyer Bond Forfeited)" : "UPHELD_CLAIM (Mine Counter-Bond Forfeited)";
  if (upholdClean) { u.escrowStatus = "RELEASED"; u.freightStatus = "RELEASED"; u.status = "settled"; }
  logEvent("SGS Oracle", "ARBITRATION_VERDICT", `${u.unitId}: ${d.verdict}`, "info");
  showBanner(`🔬 SGS ruled on ${u.unitId}: ${d.verdict}`, "info");
  playSuccessSound();
  renderAll();
}

function manualDeptAction(dept, action, detail) {
  logEvent(dept, action, detail, "info");
  showBanner(`✓ ${dept}: ${detail}`, "info");
  playSuccessSound();
  renderAll();
}

/* =====================================================================
   MODULE 6: FINANCIAL SETTLEMENT ENGINE (FEES & TREASURY)
   ===================================================================== */
function calculateNetworkFees() {
  const o = getOrigin();
  const cleanUnits = state.units.filter(u => !u.tampered);
  const cleanWeight = cleanUnits.reduce((s, u) => s + u.currentWeight, 0);
  const cargoValue = cleanWeight * (state.pricingKey === "offtake" ? COMMERCIAL.offtakeBasePrice : COMMERCIAL.spotIndexPrice);

  const operationalFeeRaw = cleanWeight * 2.00;
  const operationalFee = Math.max(250, Math.min(8500, operationalFeeRaw)); // Collar applied

  const financialFeeRaw = cargoValue * 0.0015;
  const financialFee = Math.max(150, Math.min(6000, financialFeeRaw)); // Collar applied

  const opMine = operationalFee * (0.30 / 0.65);
  const opBuyer = operationalFee * (0.25 / 0.65);
  const opCarrier = operationalFee * (0.10 / 0.65);

  const finBank = financialFee * (0.20 / 0.35);
  const finInsurer = financialFee * (0.15 / 0.35);

  const splits = { mine: opMine, buyer: opBuyer, bank: finBank, insurer: finInsurer, carrier: opCarrier };

  // ISSUE 2 FIX: Strict 10-run streak requirement
  const isCleanRun = state.alerts.length === 0;
  const qualifiesForRebate = isCleanRun && state.carrierCleanStreak >= 10;
  const carrierRebate = qualifiesForRebate ? splits.carrier : 0;
  
  const totalNetworkFee = operationalFee + financialFee;
  const treasuryRevenue = totalNetworkFee - carrierRebate;

  return { cleanWeight, cargoValue, operationalFee, financialFee, totalNetworkFee, splits, qualifiesForRebate, carrierRebate, treasuryRevenue };
}

function renderFeeBreakdowns() {
  const fees = calculateNetworkFees();
  const o = getOrigin();
  
  const feeHtml = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
      <div class="panel-inner p-3">
        <div class="text-xs text-gray-500 mb-2">Hybrid Collar Model & Cargo Basis</div>
        <div class="fee-row"><span class="fee-label">Clean Tonnage:</span> <span class="fee-value">${fees.cleanWeight.toFixed(2)} t</span></div>
        <div class="fee-row"><span class="fee-label">Total Cargo Value:</span> <span class="fee-value text-amber-400">$${fees.cargoValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span></div>
        <div class="fee-row"><span class="fee-label">Operational Pool ($2/t [Collar]):</span> <span class="fee-value">$${fees.operationalFee.toFixed(2)}</span></div>
        <div class="fee-row"><span class="fee-label">Financial Pool (15bps [Collar]):</span> <span class="fee-value">$${fees.financialFee.toFixed(2)}</span></div>
      </div>
      <div class="panel-inner p-3">
        <div class="text-xs text-gray-500 mb-2">Micro-Fee Split & Carrier Streak (${state.carrierCleanStreak}/10 Clean Runs)</div>
        <div class="fee-row"><span class="fee-label">Mine Share:</span> <span class="fee-value">$${fees.splits.mine.toFixed(2)}</span></div>
        <div class="fee-row"><span class="fee-label">Buyer Share:</span> <span class="fee-value">$${fees.splits.buyer.toFixed(2)}</span></div>
        <div class="fee-row"><span class="fee-label">Bank Share:</span> <span class="fee-value">$${fees.splits.bank.toFixed(2)}</span></div>
        <div class="fee-row"><span class="fee-label">Insurer Share:</span> <span class="fee-value">$${fees.splits.insurer.toFixed(2)}</span></div>
        <div class="fee-row">
          <span class="fee-label">Carrier Share:</span> 
          <span class="fee-value ${fees.qualifiesForRebate ? 'fee-rebate' : ''}">
            ${fees.qualifiesForRebate ? `REBATED (10/10 Streak!)` : `$${fees.splits.carrier.toFixed(2)}`}
          </span>
        </div>
      </div>
    </div>
    <div class="panel-inner p-3 border-l-4 border-amber-500 flex justify-between items-center">
      <div>
        <div class="text-xs text-gray-400 uppercase font-semibold">Net Billionloop Treasury Revenue</div>
        <div class="text-[10px] text-gray-500 mt-1">Gross Fees ($${fees.totalNetworkFee.toFixed(2)}) - Rebates ($${fees.carrierRebate.toFixed(2)})</div>
      </div>
      <div class="fee-treasury">$${fees.treasuryRevenue.toFixed(2)}</div>
    </div>
  `;

  document.getElementById("bankFeeBreakdown").innerHTML = feeHtml;
  document.getElementById("adminFeeBreakdown").innerHTML = feeHtml;
}

/* =====================================================================
   MODULE 7: SIMULATION LOOP & RENDERING
   ===================================================================== */
function stepSimulation() {
  if (state.step === 1 && !state.surveyorSigned) {
    showBanner("⛔ STAGE 1 GATE LOCKED: SGS must sign the origin assay before minting.", "danger");
    pauseSim();
    return;
  }

  state.step += 1;
  const dest = getDest();

  if (state.step === 1) {
    state.units.forEach(u => { u.triangulated = true; u.status = "triangulated"; });
    logEvent("Mine Weighbridge", "TRIANGULATION_PASSED", "LiDAR Vol × XRT Density verified. ANPR centering active.", "info");
    playTone(440, 0.08);
    if (!state.surveyorSigned) {
      showBanner("⚠️ Stage 1 complete. Awaiting SGS signature.", "warn");
      pauseSim(); renderAll(); return;
    }
  }

  if (state.step === 2) {
    state.surveyorSigned = true;
    state.units.forEach(u => { u.status = "minted"; u.hash = simulateLedgerSignature(u.passportId + "SGS"); });
    logEvent("SGS Oracle", "STAGE2_PASSPORTS_MINTED", `Passports minted using ${state.pricingKey.toUpperCase()} terms.`, "info");
    playSuccessSound();
  }

  if (state.step >= 3 && state.step <= 14) {
    const pct = Math.min(100, Math.round(((state.step - 2) / 13) * 100));
    const autoDeadZone = (state.step >= 6 && state.step <= 8);
    const effectiveDeadZone = state.inDeadZone || autoDeadZone;

    if (effectiveDeadZone) {
      state.offlineBufferedPackets += state.units.filter(isUnitActive).length;
      state.units.forEach(u => { if (isUnitActive(u)) { u.status = "buffered"; u.lat -= 0.18; u.lon += 0.24; } });
      if (state.step === 6) logEvent("Edge Telemetry", "STORE_AND_FORWARD", "Entered dead zone. Offline buffering active.", "warn");
    } else {
      if (state.offlineBufferedPackets > 0) { logEvent("Edge Telemetry", "SYNC_COMPLETE", "Exited dead zone. Synced packets.", "info"); state.offlineBufferedPackets = 0; }
      state.units.forEach(u => { if (isUnitActive(u)) { u.status = "transit"; u.heartbeatSec = 5; u.lat -= 0.21; u.lon += 0.29; } });
      if (state.step % 3 === 0) logEvent("Edge Node", "HEARTBEAT_OK", `Seals verified at ${pct}%.`, "info");
    }
  }

  // STAGE 15: FINANCIAL SETTLEMENT
  if (state.step >= 15) {
    state.offlineBufferedPackets = 0;
    let settledCount = 0;
    let frozenCount = 0;

    state.units.forEach(u => {
      if (u.escrowStatus === "SETTLED_PARTIAL") { settledCount++; return; }
      
      if (!u.tampered) {
        u.status = "settled";
        u.escrowStatus = "RELEASED";
        u.freightStatus = "RELEASED";
        
        // ISSUE 3 FIX: Apply actual DMT + Grade math here
        const calc = calculateCommercialSettlement(u.currentWeight, u.currentMoisture, u.currentGrade, state.pricingKey);
        
        // If natural grade is below floor, freeze it!
        if (calc.isRejection) {
          u.tampered = true;
          u.faultType = "dilution";
          u.faultReason = `Natural grade ${u.currentGrade}% breached ${COMMERCIAL.rejectionFloor}% floor.`;
          u.escrowStatus = "FROZEN";
          u.freightStatus = "FORFEITED";
          frozenCount++;
        } else {
          u.calculatedPayoutUsd = calc.totalPayout;
          settledCount++;
        }
      } else {
        frozenCount++;
      }
    });

    // ISSUE 2 FIX: Handle Streak Logic
    if (frozenCount === 0) {
      state.carrierCleanStreak = Math.min(10, state.carrierCleanStreak + 1);
    } else {
      state.carrierCleanStreak = 0; // Reset on failure
    }

    logEvent("Oracle Settlement", "SETTLED", `${settledCount} units auto-settled (DMT & Grade applied). ${frozenCount} frozen.`, frozenCount > 0 ? "warn" : "info");
    showBanner(frozenCount > 0 ? `✅ Arrival: ${settledCount} settled. ${frozenCount} frozen.` : `✅ All ${settledCount} units settled. Carrier Streak: ${state.carrierCleanStreak}/10.`, frozenCount > 0 ? "warn" : "info");
    playSuccessSound();
    pauseSim();
  }

  renderAll();
}

function startSim() {
  if (state.running) return;
  if (state.step >= 15) { showBanner("Simulation complete. Press Reset.", "warn"); return; }
  if (state.step === 1 && !state.surveyorSigned) { showBanner("⛔ Gate locked. Sign SGS first.", "danger"); return; }
  state.running = true;
  timer = setInterval(stepSimulation, state.speedMs);
  renderAll();
}

function pauseSim() { state.running = false; if (timer) clearInterval(timer); timer = null; renderAll(); }

function resetSim() {
  pauseSim();
  state.step = 0; state.surveyorSigned = false; state.inDeadZone = false; state.offlineBufferedPackets = 0;
  state.railShuntAuthorized = false; state.alerts = []; state.auditLog = []; state.custodyEvents = [];
  state.disputes = []; state.emails = []; state.mapInitialized = false;

  document.getElementById("deadZoneToggleBtn").textContent = "📶 Dead Zone: OFF";
  document.getElementById("emailBadge").textContent = "0"; document.getElementById("emailBadge").className = "badge badge-gray";
  document.getElementById("edgeFeed").innerHTML = `<div class="text-gray-600">Waiting for simulation start...</div>`;
  document.getElementById("crossDeptTicker").textContent = "Zero-trust ledger synchronized across 7 stakeholder organizations.";
  document.getElementById("custodyTimeline").innerHTML = `<div class="text-sm text-gray-500">No custody events recorded yet.</div>`;
  document.getElementById("auditTrail").innerHTML = `<div class="text-gray-600">No audit events yet.</div>`;
  document.getElementById("notifyBanner").classList.add("hidden");

  buildUnits();
  renderAll();
}

function renderAll() {
  const o = getOrigin(); const d = getDest(); const m = getMode();
  const pct = Math.min(100, Math.round((state.step / 15) * 100));

  document.getElementById("corridorSubtitle").textContent = `${o.name} → ${d.name} · ${m.label}`;
  document.getElementById("routeDist").textContent = `${d.distanceKm} km`;
  document.getElementById("routeProgress").textContent = `${pct}%`;

  const cleanUnits = state.units.filter(u => !u.tampered);
  const frozenUnits = state.units.filter(u => u.tampered);
  const settledUnits = state.units.filter(u => u.escrowStatus === "RELEASED" || u.escrowStatus === "SETTLED_PARTIAL");

  document.getElementById("netStatusText").textContent = `${cleanUnits.length}/${m.unitCount} CLEAN`;
  document.getElementById("netDot").className = `status-dot pulse-dot ${frozenUnits.length > 0 ? "bg-amber-400" : "bg-green-500"}`;

  document.getElementById("deadZoneToggleBtn").textContent = state.inDeadZone ? "📶 Dead Zone: ON (Buffering)" : "📶 Dead Zone: OFF";

  const isBuffered = state.units.some(u => u.status === "buffered");
  const linkBadge = document.getElementById("telemetryLinkBadge");
  if (isBuffered) { linkBadge.className = "badge badge-gray"; linkBadge.textContent = `OFFLINE STORE & FORWARD (${state.offlineBufferedPackets} PKTS)`; }
  else { linkBadge.className = "badge badge-green"; linkBadge.textContent = "5G/SAT TELEMETRY ONLINE · 15s SLA"; }

  const gateBadge = document.getElementById("surveyorGateBadge");
  const gateText = document.getElementById("surveyorGateText");
  const quickSignBtn = document.getElementById("quickSurveyorSignBtn");
  const railShuntBtn = document.getElementById("railShuntBtn");
  
  if (state.surveyorSigned) {
    gateBadge.className = "badge badge-green"; gateBadge.textContent = "STAGE 2 MINTED: SGS SIGNED ✓";
    quickSignBtn.classList.add("hidden"); gateText.textContent = "Passports minted. Tranches unlocked.";
  } else {
    gateBadge.className = "badge badge-amber"; gateBadge.textContent = "STAGE 1 GATE: AWAITING SURVEYOR";
    quickSignBtn.classList.remove("hidden"); gateText.textContent = "SGS Oracle signs before minting.";
  }
  if (state.modeKey === "rail") { railShuntBtn.classList.remove("hidden"); railShuntBtn.textContent = state.railShuntAuthorized ? "✓ Marshaling Shunt Active" : "🔀 Authorize Shunt"; }
  else railShuntBtn.classList.add("hidden");

  // Map rendering (DOM safe)
  const map = document.getElementById("routeMap");
  if (map) {
    if (!state.mapInitialized) {
      let html = `<div class="map-line" style="left:6%; width:89%"></div><div class="map-line passed" id="mapPassedLine" style="left:6%; width:0%"></div>`;
      d.waypoints.forEach(wp => { html += `<div class="map-node" id="node-${wp.id}" style="left:${wp.pos}%" title="${wp.name}"><div class="absolute top-5 left-1/2 -translate-x-1/2 text-[10px] mono text-gray-400 whitespace-nowrap">${wp.name}</div></div>`; });
      html += `<div class="map-train" id="mapTrain" style="left: 6%;"><span class="vehicle-forward">${m.vehicleIcon}</span></div>`;
      map.innerHTML = html; state.mapInitialized = true;
    }
    const trainPos = Math.min(95, Math.max(6, 6 + (pct * 0.89)));
    const trainEl = document.getElementById("mapTrain"); const passedLineEl = document.getElementById("mapPassedLine");
    if (trainEl) { trainEl.style.transitionDuration = `${state.speedMs}ms`; trainEl.style.left = `${trainPos}%`; if (state.alerts.some(a => !a.resolved)) trainEl.classList.add("alert-train"); else trainEl.classList.remove("alert-train"); }
    if (passedLineEl) passedLineEl.style.width = `${Math.max(0, trainPos - 6)}%`;
    d.waypoints.forEach(wp => { const nodeEl = document.getElementById(`node-${wp.id}`); if (nodeEl) { if (trainPos >= wp.pos) nodeEl.classList.add("passed"); else nodeEl.classList.remove("passed"); if (wp.isDeadZone && isBuffered) nodeEl.classList.add("deadzone-node"); else nodeEl.classList.remove("deadzone-node"); } });
  }

  document.getElementById("convoyHeaderTitle").textContent = state.modeKey === "truck" ? `CONVOY-A · ${m.unitCount} UNITS ($${(m.maxTrancheUsd/1000).toFixed(0)}K MAX TRANCHE)` : `RAIL CONSIST · ${m.unitCount} WAGONS ($${(m.maxTrancheUsd/1000).toFixed(1)}K MAX)`;

  const grid = document.getElementById("wagonGrid");
  if (grid) {
    grid.innerHTML = state.units.map(u => {
      let dotColor = "bg-gray-500"; let borderCls = "border-[#1f2a36]"; let statusLabel = "STANDBY";
      if (u.status === "triangulated") { dotColor = "bg-amber-500"; statusLabel = "TRIANGULATED"; }
      if (u.status === "minted" || u.status === "transit") { dotColor = "bg-blue-500"; statusLabel = "IN TRANSIT"; }
      if (u.status === "buffered") { dotColor = "bg-slate-400"; borderCls = "border-slate-500/60"; statusLabel = "STORE & FWD"; }
      if (u.status === "settled") { dotColor = "bg-green-500"; borderCls = "border-emerald-500/50"; statusLabel = "SETTLED"; }
      if (u.status === "frozen") { dotColor = "bg-red-500"; borderCls = "border-red-500 glow-red"; statusLabel = "FROZEN"; }

      return `
        <div class="wagon panel-inner p-3 border ${borderCls} cursor-pointer" onclick="openUnitModal(${u.index})">
          <div class="flex items-center justify-between mb-1.5"><span class="mono font-bold text-xs text-amber-400">${u.unitId}</span><span class="flex items-center gap-1 text-[10px] mono text-gray-300"><span class="status-dot ${dotColor}"></span>${statusLabel}</span></div>
          <div class="text-[10px] text-gray-500 mono mb-1.5">${u.headId} · ${u.passportId}</div>
          <div class="grid grid-cols-2 gap-1 text-[11px] mono bg-[#0a0e14] p-2 rounded border border-[#1f2a36]">
            <div><span class="text-gray-500">Wt:</span> <span class="${u.currentWeight < u.startWeight ? "text-red-400 font-bold" : "text-gray-200"}">${u.currentWeight}t</span></div>
            <div><span class="text-gray-500">H₂O:</span> <span class="${u.currentMoisture > u.startMoisture + 1 ? "text-red-400 font-bold" : "text-blue-300"}">${u.currentMoisture}%</span></div>
            <div><span class="text-gray-500">Seal:</span> <span class="${u.activeSealIntact ? "text-emerald-400" : "text-red-400"}">${u.activeSealIntact ? "ACTIVE✓" : "BROKEN!"}</span></div>
            <div><span class="text-gray-500">Payout:</span> <span class="${u.escrowStatus === "FROZEN" ? "text-red-400" : "text-amber-300"}">$${(u.calculatedPayoutUsd/1000).toFixed(1)}k</span></div>
          </div>
          ${u.faultType === "jamming" ? `<div class="mt-1 text-[10px] text-red-400 mono font-bold">⚠ JAMMED (${u.routeDeviationM}m OFF-ROUTE)</div>` : ""}
        </div>`;
    }).join("");
  }

  const alertFeed = document.getElementById("alertFeed");
  const activeAlerts = state.alerts.filter(a => !a.resolved);
  document.getElementById("alertCount").textContent = `${activeAlerts.length} ACTIVE`;
  document.getElementById("insAlerts").textContent = activeAlerts.length;

  if (alertFeed) {
    if (state.alerts.length === 0) alertFeed.innerHTML = `<div class="text-gray-600 text-sm">No alerts. All sensors passing.</div>`;
    else {
      alertFeed.innerHTML = state.alerts.map(a => {
        const u = state.units.find(x => x.index === a.unitIndex);
        return `
          <div class="alert-item p-3 mb-2.5 rounded-lg border ${a.resolved ? "border-emerald-500/40 bg-emerald-500/5" : "border-red-500/50 bg-red-500/10"}">
            <div class="flex items-center justify-between gap-2 mb-1"><span class="font-bold text-xs ${a.resolved ? "text-emerald-400" : "text-red-300"}">${a.unitId} — ${a.title}</span><span class="mono text-[10px] text-gray-400">${a.ts}</span></div>
            <p class="text-xs text-gray-300 mb-2">${a.reason}</p>
            ${u && !a.resolved ? `
              <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-red-500/20">
                <span class="text-[10px] mono text-gray-400 mr-1">3-of-3 Multi-Sig:</span>
                <button onclick="signMultiSig(${u.index}, 'buyer')" class="px-2 py-0.5 rounded text-[10px] mono ${u.multiSig.buyer ? "bg-emerald-600 text-white" : "bg-[#1a2330] text-gray-300 hover:bg-[#263345]"}">${u.multiSig.buyer ? "✓ Buyer" : "1. Buyer"}</button>
                <button onclick="signMultiSig(${u.index}, 'insurer')" class="px-2 py-0.5 rounded text-[10px] mono ${u.multiSig.insurer ? "bg-emerald-600 text-white" : "bg-[#1a2330] text-gray-300 hover:bg-[#263345]"}">${u.multiSig.insurer ? "✓ Insurer" : "2. Insurer"}</button>
                <button onclick="signMultiSig(${u.index}, 'bank')" class="px-2 py-0.5 rounded text-[10px] mono ${u.multiSig.bank ? "bg-emerald-600 text-white" : "bg-[#1a2330] text-gray-300 hover:bg-[#263345]"}">${u.multiSig.bank ? "✓ Bank" : "3. Bank"}</button>
              </div>
            ` : `<div class="text-[11px] mono text-emerald-400">✓ Resolved</div>`}
          </div>`;
      }).join("");
    }
  }

  const totalStartWt = state.units.reduce((s, u) => s + u.startWeight, 0);
  const totalCurrWt = state.units.reduce((s, u) => s + u.currentWeight, 0);
  document.getElementById("mineSubtitle").textContent = `${o.name} · Pre-Gate KYC`;
  document.getElementById("mineCommodityName").textContent = o.commodity;
  document.getElementById("mineCommoditySpec").textContent = `${o.baseGrade}${o.gradeUnit} · ${o.baseMoisture}% H₂O`;
  document.getElementById("mineWeightIn").textContent = `${totalStartWt.toFixed(2)} t`;
  document.getElementById("mineSecretCost").innerHTML = formatCommercialSecret(`$${o.mineSecretCostPerTon.toFixed(2)} / t`, "mineCost");
  document.getElementById("mineLoaded").textContent = state.step >= 1 ? m.unitCount : 0;
  document.getElementById("mineTotalUnits").textContent = m.unitCount;
  document.getElementById("mineConvoyLabel").textContent = m.shortLabel;

  const mineTable = document.getElementById("mineTable");
  if (mineTable) {
    mineTable.innerHTML = state.units.map(u => {
      const calc = calculateCommercialSettlement(u.startWeight, u.startMoisture, u.startGrade, state.pricingKey);
      return `<tr><td class="py-2 px-2 text-amber-400">${u.headId}</td><td class="py-2 px-2 text-gray-300">${u.driver}</td><td class="py-2 px-2">${u.unitId}</td><td class="py-2 px-2">${u.startWeight} t</td><td class="py-2 px-2 text-blue-300">${u.startMoisture}%</td><td class="py-2 px-2 font-bold text-emerald-400">${calc.dmt.toFixed(2)} t</td><td class="py-2 px-2">${u.startGrade}%</td><td class="py-2 px-2">${u.triangulated ? '<span class="badge badge-green">VERIFIED ✓</span>' : '<span class="badge badge-gray">PENDING</span>'}</td></tr>`;
    }).join("");
  }

  document.getElementById("survGateStatus").textContent = state.surveyorSigned ? "SIGNED ✓" : "Blocking";
  document.getElementById("survTriStatus").textContent = state.step >= 1 ? "Verified" : "Pending";
  document.getElementById("survDisputeCount").textContent = `${state.disputes.filter(x => x.status !== "RESOLVED").length} Open`;
  
  const arbPanel = document.getElementById("surveyorArbitrationPanel");
  if (arbPanel) {
    if (state.disputes.length === 0) arbPanel.innerHTML = `<div class="text-sm text-gray-500">No disputes pending.</div>`;
    else {
      arbPanel.innerHTML = state.disputes.map(dis => `
        <div class="panel-inner p-3 mb-2 flex flex-wrap items-center justify-between gap-2">
          <div><span class="font-bold mono text-amber-400">${dis.unitId}</span> · Bonds: <span class="mono text-emerald-400">Buyer $5k + Mine $5k</span><div class="text-xs text-gray-400 mt-0.5">${dis.verdict || "Awaiting SGS tie-breaker."}</div></div>
          ${dis.status !== "RESOLVED" ? `<div class="flex gap-2"><button onclick="resolveDisputeBySurveyor(${dis.unitIndex}, true)" class="btn-primary text-xs py-1 px-2.5">Rule Clean</button><button onclick="resolveDisputeBySurveyor(${dis.unitIndex}, false)" class="btn-danger text-xs py-1 px-2.5">Rule Claim</button></div>` : `<span class="badge badge-green">RESOLVED</span>`}
        </div>`).join("");
    }
  }

  const earnedFreight = state.units.filter(u => u.freightStatus !== "FORFEITED").reduce((s, u) => s + u.freightUsd, 0);
  document.getElementById("carrierFreightTotal").textContent = `$${earnedFreight.toLocaleString()}`;
  document.getElementById("carrierCleanStreak").textContent = `${state.carrierCleanStreak} / 10 Clean Runs`;
  document.getElementById("carrierBufferStatus").textContent = isBuffered ? `Buffering (${state.offlineBufferedPackets} pkts)` : "Online";

  const verifiedDrivers = state.units.filter(u => u.currentDriver === u.driver).length;
  const kycEl = document.getElementById("carrierKycStatus");
  kycEl.textContent = `${verifiedDrivers} / ${state.units.length} Verified`;
  kycEl.className = verifiedDrivers === state.units.length ? "text-lg font-bold text-green-400 mt-1" : "text-lg font-bold text-red-400 mt-1";

  const carrierTable = document.getElementById("carrierTable");
  if (carrierTable) carrierTable.innerHTML = state.units.map(u => `<tr><td class="py-2 px-2 text-amber-400">${u.unitId}</td><td class="py-2 px-2 ${u.currentDriver !== u.driver ? "text-red-400 font-bold" : "text-gray-300"}">${u.currentDriver}</td><td class="py-2 px-2"><span class="badge badge-green">TARP OK ✓</span></td><td class="py-2 px-2 text-gray-400">${u.activeSealKey}</td><td class="py-2 px-2 text-emerald-400">$${u.freightUsd.toLocaleString()}</td><td class="py-2 px-2"><span class="badge ${u.freightStatus === "RELEASED" ? "badge-green" : u.freightStatus === "FORFEITED" ? "badge-red" : "badge-amber"}">${u.freightStatus}</span></td></tr>`).join("");

  document.getElementById("buyerSubtitle").textContent = `${d.name} · Programmable Settlement`;
  document.getElementById("buyerOriginName").textContent = o.shortName;
  document.getElementById("buyerQty").textContent = `${totalCurrWt.toFixed(2)} t WMT`;
  document.getElementById("buyerWeightDelta").textContent = `Origin: ${totalStartWt.toFixed(2)} t (Δ ${(totalCurrWt - totalStartWt).toFixed(2)} t)`;
  document.getElementById("buyerProgress").textContent = `${pct}%`;
  document.getElementById("buyerProgressBar").style.width = `${pct}%`;

  const buyerSurveyorBadge = document.getElementById("buyerSurveyorBadge");
  if (state.surveyorSigned) { buyerSurveyorBadge.textContent = "SGS Certified ✓"; buyerSurveyorBadge.className = "text-xs text-green-400 mt-1"; }
  else { buyerSurveyorBadge.textContent = "Awaiting SGS"; buyerSurveyorBadge.className = "text-xs text-amber-400 mt-1"; }

  const commercialEl = document.getElementById("buyerCommercialEngine");
  if (commercialEl) {
    const firstUnit = cleanUnits[0] || state.units[0];
    if (firstUnit) {
      const calc = calculateCommercialSettlement(firstUnit.startWeight, firstUnit.startMoisture, firstUnit.startGrade, state.pricingKey);
      const isOfftake = state.pricingKey === "offtake";
      commercialEl.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div class="panel-inner p-3"><div class="text-gray-500 mb-2">1. DMT Conversion (Base WMT ${firstUnit.startWeight}t)</div><div class="fee-row"><span class="fee-label">Moisture Deduction:</span> <span class="fee-value text-blue-300">-${firstUnit.startMoisture}% H₂O</span></div><div class="fee-row border-t border-[#2a3644] pt-2 mt-1"><span class="fee-label font-bold">Dry Metric Tons (DMT):</span> <span class="fee-value text-emerald-400 font-bold">${calc.dmt.toFixed(2)} t</span></div></div>
          <div class="panel-inner p-3"><div class="text-gray-500 mb-2">2. Pricing Base (${isOfftake ? 'Offtake' : 'Spot'})</div><div class="fee-row"><span class="fee-label">Base Price:</span> <span class="fee-value">$${calc.basePrice.toFixed(2)}/t</span></div><div class="fee-row"><span class="fee-label">Grade Adj (${firstUnit.startGrade}%):</span> <span class="fee-value ${calc.gradeAdjustment >= 0 ? 'text-green-400' : 'text-red-400'}">${calc.gradeAdjustment >= 0 ? '+' : ''}$${calc.gradeAdjustment.toFixed(2)}</span></div><div class="fee-row border-t border-[#2a3644] pt-2 mt-1"><span class="fee-label font-bold">Final Price:</span> <span class="fee-value text-amber-400 font-bold">$${calc.finalPrice.toFixed(2)}/t</span></div></div>
          <div class="panel-inner p-3 flex flex-col justify-between"><div><div class="text-gray-500 mb-1">3. Total Settlement</div><div class="text-[10px] text-gray-400">${calc.adjustmentLabel}</div></div><div class="text-xl font-bold text-emerald-400 mt-2">$${calc.totalPayout.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div></div>
        </div>`;
    }
  }

  const buyerReceipt = document.getElementById("buyerReceipt");
  if (buyerReceipt) {
    if (state.step < 15) buyerReceipt.innerHTML = `<div class="text-sm text-gray-400">Shipment in progress (${pct}%). Clean units auto-settle on arrival.</div>`;
    else buyerReceipt.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"><div class="panel-inner p-3"><div class="text-gray-500">Clean Settled</div><div class="text-lg font-bold text-emerald-400 mt-1">${cleanUnits.length} / ${m.unitCount} Units</div></div><div class="panel-inner p-3"><div class="text-gray-500">Compromised</div><div class="text-lg font-bold text-red-400 mt-1">${frozenUnits.length} Units</div></div><div class="panel-inner p-3"><div class="text-gray-500">Net Tonnage</div><div class="text-lg font-bold text-amber-400 mt-1">${totalCurrWt.toFixed(2)} t WMT</div></div></div>`;
  }

  const cleanWeight = cleanUnits.reduce((s, u) => s + u.currentWeight, 0);
  const releasedUsd = settledUnits.reduce((s, u) => s + u.calculatedPayoutUsd, 0);
  const frozenUsd = state.units.filter(u => u.escrowStatus === "FROZEN").reduce((s, u) => s + u.maxTrancheUsd, 0);

  document.getElementById("bankQty").textContent = `${cleanWeight.toFixed(2)} t`;
  document.getElementById("bankCleanTranches").textContent = `${cleanUnits.length} / ${m.unitCount} Healthy`;
  document.getElementById("bankSecretFee").innerHTML = formatCommercialSecret("1.35% ($6,750)", "bankFee");
  document.getElementById("bankReleasedAmount").textContent = `$${releasedUsd.toLocaleString(undefined, {maximumFractionDigits: 0})}`;
  document.getElementById("bankFrozenAmount").textContent = `$${frozenUsd.toLocaleString()} Frozen`;
  document.getElementById("bankStatus").textContent = state.step >= 15 ? "Settled (Granular)" : state.surveyorSigned ? "Active Escrow" : "Awaiting SGS";
  document.getElementById("bankEscrowSub").textContent = state.step >= 15 ? "Granular settled" : state.surveyorSigned ? `${m.unitCount} tranches live` : "Awaiting SGS";

  const trancheGrid = document.getElementById("bankTrancheGrid");
  if (trancheGrid) trancheGrid.innerHTML = state.units.map(u => {
    const cls = u.escrowStatus === "FROZEN" ? "border-red-500/60 bg-red-500/10 text-red-300" : u.escrowStatus === "RELEASED" || u.escrowStatus === "SETTLED_PARTIAL" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300" : "border-[#2a3644] bg-[#0d1420] text-gray-300";
    return `<div class="p-2.5 rounded border ${cls} mono text-xs cursor-pointer" onclick="openUnitModal(${u.index})"><div class="flex justify-between font-bold"><span>${u.unitId}</span><span>$${(u.calculatedPayoutUsd/1000).toFixed(1)}k</span></div><div class="text-[10px] mt-1 opacity-85">${u.escrowStatus}</div></div>`;
  }).join("");

  const bankEv = document.getElementById("bankEvidence");
  if (bankEv) {
    const checks = [
      { label: "1. HSM Triangulation", ok: state.step >= 1 }, { label: "2. XRT & Moisture Baseline", ok: state.step >= 1 },
      { label: "3. SGS Signature", ok: state.surveyorSigned }, { label: "4. Carrier GIT & KYC", ok: state.step >= 1 },
      { label: "5. Port Oracle Verification", ok: state.step >= 15 }
    ];
    bankEv.innerHTML = checks.map(c => `<div class="panel-inner p-3 flex items-center justify-between"><span class="text-sm">${c.label}</span><span class="badge ${c.ok ? "badge-green" : "badge-gray"}">${c.ok ? "VERIFIED ✓" : "PENDING"}</span></div>`).join("");
  }

  document.getElementById("insGps").textContent = state.units[0] ? `${state.units[0].lat}, ${state.units[0].lon}` : "--";
  document.getElementById("insHistory").textContent = state.custodyEvents.length;
  document.getElementById("auditCount").textContent = state.auditLog.length;

  const timeline = document.getElementById("custodyTimeline");
  if (timeline && state.custodyEvents.length > 0) {
    timeline.innerHTML = state.custodyEvents.slice(0, 15).map(ev => `<div class="panel-inner p-2.5 flex items-center justify-between text-xs"><div><span class="mono text-gray-500">[${ev.ts}]</span> <span class="font-bold text-amber-400">${ev.dept}</span> — ${ev.detail}</div><span class="badge ${ev.severity === "danger" ? "badge-red" : ev.severity === "warn" ? "badge-amber" : "badge-green"}">${ev.action}</span></div>`).join("");
  }

  const auditEl = document.getElementById("auditTrail");
  if (auditEl && state.auditLog.length > 0) auditEl.innerHTML = state.auditLog.map(ev => `<div class="py-1.5 border-b border-[#1f2a36]"><span class="text-gray-500">[${ev.ts}]</span> <span class="text-amber-400 font-bold">${ev.dept}</span> · <span class="text-blue-400">${ev.action}</span>: <span class="text-gray-300">${ev.detail}</span></div>`).join("");

  const roleInfo = ROLE_TOKENS[state.activeRole];
  document.getElementById("ssoSessionBadge").textContent = `Auth Token: ${roleInfo.token} · Scope: ${roleInfo.scope} · ZT-Mask: ${state.zeroTrustMask ? "ACTIVE" : "OFF"}`;

  renderFeeBreakdowns();
}

function openUnitModal(idx) {
  const u = state.units.find(x => x.index === idx);
  if (!u) return;
  const calc = calculateCommercialSettlement(u.currentWeight, u.currentMoisture, u.currentGrade, state.pricingKey);
  
  document.getElementById("modalTokenId").textContent = `${u.passportId} · ${u.unitId} (${u.headId})`;
  const anomalyBlock = (u.tampered || u.faultResolved) ? `<div class="p-3 rounded ${u.tampered ? "bg-red-500/15 border border-red-500/40 text-red-200" : "bg-amber-500/15 border border-amber-500/40 text-amber-200"}"><strong>${u.tampered ? "Anomaly Flag" : "Resolved Anomaly"}:</strong> ${u.faultReason}</div>` : "";
    
  document.getElementById("modalBody").innerHTML = `
    <div class="space-y-3 text-xs">
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div class="panel-inner p-3"><div class="text-gray-500">Calculated Payout</div><div class="text-base font-bold text-amber-400 mono mt-0.5">$${u.calculatedPayoutUsd.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} (${u.escrowStatus})</div></div>
        <div class="panel-inner p-3"><div class="text-gray-500">Commercial Terms</div><div class="text-base font-bold text-emerald-400 mono mt-0.5">${state.pricingKey.toUpperCase()}</div></div>
        <div class="panel-inner p-3"><div class="text-gray-500">Active Seal Key</div><div class="text-xs font-bold mono mt-1 ${u.activeSealIntact ? "text-emerald-400" : "text-red-400"}">${u.activeSealKey}</div></div>
      </div>
      
      <div class="panel-inner p-3 space-y-1.5 mono bg-[#0a0e14]">
        <div class="text-xs font-bold text-amber-400 mb-2">Settlement Calculation:</div>
        <div class="flex justify-between"><span class="text-gray-500">WMT:</span> <span>${u.currentWeight} t</span></div>
        <div class="flex justify-between"><span class="text-gray-500">Moisture:</span> <span>-${u.currentMoisture}%</span></div>
        <div class="flex justify-between border-b border-[#2a3644] pb-1"><span class="text-gray-500 font-bold">DMT:</span> <span class="text-emerald-400 font-bold">${calc.dmt.toFixed(2)} t</span></div>
        <div class="flex justify-between pt-1"><span class="text-gray-500">Base Price:</span> <span>$${calc.basePrice.toFixed(2)}/t</span></div>
        <div class="flex justify-between"><span class="text-gray-500">Grade (${u.currentGrade}%):</span> <span class="${calc.gradeAdjustment >= 0 ? 'text-green-400' : 'text-red-400'}">${calc.gradeAdjustment >= 0 ? '+' : ''}$${calc.gradeAdjustment.toFixed(2)}/t</span></div>
        <div class="flex justify-between border-b border-[#2a3644] pb-1"><span class="text-gray-500 font-bold">Final Price:</span> <span class="text-amber-400 font-bold">$${calc.finalPrice.toFixed(2)}/t</span></div>
        <div class="flex justify-between pt-1"><span class="text-gray-500">Total Payout:</span> <span class="text-lg font-bold text-white">$${calc.totalPayout.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span></div>
      </div>

      <div class="panel-inner p-3 space-y-1.5 mono text-[10px] text-gray-500">
        <div class="flex justify-between"><span>Simulated Ledger Hash:</span> <span class="token-hash">${u.hash}</span></div>
        <div class="italic text-gray-600">Note: This is a simulated cryptographic signature for demonstration purposes only. Real deployments utilize hardware-secured ECDSA or Ed25519 signatures.</div>
      </div>
      
      ${anomalyBlock}
    </div>
  `;
  const modal = document.getElementById("tokenModal");
  modal.classList.remove("hidden"); modal.classList.add("flex");
}

function closeModal() { const m = document.getElementById("tokenModal"); m.classList.add("hidden"); m.classList.remove("flex"); }

function openOutboxModal() {
  const body = document.getElementById("outboxBody");
  if (state.emails.length === 0) body.innerHTML = `<div class="text-sm text-gray-500 py-8 text-center">No incident emails dispatched yet.</div>`;
  else body.innerHTML = state.emails.map(m => `<div class="panel-inner p-4 border-l-4 border-red-500 text-xs space-y-1.5"><div class="flex justify-between text-gray-400 mono"><span>${m.id}</span><span>${m.ts}</span></div><div class="font-bold text-amber-400">${m.subject}</div><div class="text-gray-500 mono">To: ${m.to}</div><p class="text-gray-200 pt-1">${m.body}</p></div>`).join("");
  const modal = document.getElementById("outboxModal"); modal.classList.remove("hidden"); modal.classList.add("flex");
}
function closeOutboxModal() { const m = document.getElementById("outboxModal"); m.classList.add("hidden"); m.classList.remove("flex"); }

/* =====================================================================
   INITIALIZATION & EVENT LISTENERS
   ===================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  buildUnits(); enforceRBAC(state.activeRole); renderAll();

  setInterval(() => { const clk = document.getElementById("clock"); if (clk) clk.textContent = nowTime(); }, 1000);

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("hidden-rbac")) { showBanner("🔒 Access Denied: RBAC prevents switching.", "danger"); return; }
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.tab;
      document.querySelectorAll(".tab-content").forEach(sec => sec.classList.add("hidden"));
      const activeSec = document.getElementById(`tab-${target}`);
      if (activeSec) activeSec.classList.remove("hidden");
    });
  });

  const docsBtn = document.getElementById("docsDropdownBtn"); const docsMenu = document.getElementById("docsDropdownMenu");
  if (docsBtn && docsMenu) {
    docsBtn.addEventListener("click", (e) => { e.stopPropagation(); docsMenu.classList.toggle("hidden"); });
    document.addEventListener("click", () => docsMenu.classList.add("hidden"));
  }

  document.querySelectorAll(".docs-jump-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById("docsHiddenTabBtn").click();
      const sec = document.getElementById(btn.dataset.docSec);
      if (sec) sec.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("startBtn").addEventListener("click", startSim);
  document.getElementById("pauseBtn").addEventListener("click", pauseSim);
  document.getElementById("resetBtn").addEventListener("click", resetSim);

  document.querySelectorAll(".speed-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".speed-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active"); state.speedMs = parseInt(btn.dataset.speed, 10);
      if (state.running) { pauseSim(); startSim(); }
    });
  });

  document.getElementById("originSelect").addEventListener("change", (e) => { state.originKey = e.target.value; resetSim(); });
  document.getElementById("destSelect").addEventListener("change", (e) => { state.destKey = e.target.value; resetSim(); });
  document.getElementById("modeSelect").addEventListener("change", (e) => { state.modeKey = e.target.value; resetSim(); });
  document.getElementById("pricingSelect").addEventListener("change", (e) => { state.pricingKey = e.target.value; resetSim(); });

  document.getElementById("injectFaultBtn").addEventListener("click", () => {
    const unitIdx = parseInt(document.getElementById("faultUnitSelect").value, 10);
    const faultType = document.getElementById("faultTypeSelect").value;
    triggerAnomaly(unitIdx, faultType);
  });

  document.getElementById("deadZoneToggleBtn").addEventListener("click", () => {
    state.inDeadZone = !state.inDeadZone;
    logEvent("Edge", state.inDeadZone ? "DEAD_ZONE_ENTERED" : "DEAD_ZONE_EXITED", state.inDeadZone ? "Switched to Store-and-Forward." : "Connectivity restored.", "warn");
    renderAll();
  });

  document.getElementById("quickSurveyorSignBtn").addEventListener("click", () => {
    state.surveyorSigned = true; logEvent("SGS", "MANUAL_ORIGIN_SIGN", "Signed Stage 1 data.", "info");
    showBanner("🔬 SGS Signature recorded. Minting unlocked.", "info"); playSuccessSound(); renderAll();
  });
  document.getElementById("surveyorApproveBtn").addEventListener("click", () => {
    state.surveyorSigned = true; logEvent("SGS", "MANUAL_ORIGIN_SIGN", "Signed Stage 1 data.", "info");
    showBanner("🔬 SGS Signature recorded.", "info"); playSuccessSound(); renderAll();
  });

  document.getElementById("railShuntBtn").addEventListener("click", () => {
    state.railShuntAuthorized = !state.railShuntAuthorized;
    logEvent("Rail", "SHUNT_AUTH", "Locomotive decoupling authorized.", "info"); showBanner("🔀 Shunt active.", "info"); renderAll();
  });

  document.getElementById("activeRoleSelect").addEventListener("change", (e) => {
    state.activeRole = e.target.value; enforceRBAC(state.activeRole);
    if (state.activeRole !== "all" && state.activeRole !== "admin") {
      const mainTab = document.querySelector(`.tab-btn[data-tab="${state.activeRole}"]`);
      if (mainTab) mainTab.click();
    } else if (state.activeRole === "admin") document.querySelector(`.tab-btn[data-tab="admin"]`).click();
    renderAll();
  });

  document.getElementById("zeroTrustToggleBtn").addEventListener("click", (e) => {
    state.zeroTrustMask = !state.zeroTrustMask;
    e.target.textContent = state.zeroTrustMask ? "🔐 ZT-Mask: ON" : "🔓 ZT-Mask: OFF"; renderAll();
  });

  document.getElementById("openBusModalBtn").addEventListener("click", () => document.querySelector('.tab-btn[data-tab="admin"]').click());
  document.getElementById("openOutboxBtn").addEventListener("click", openOutboxModal);
  document.getElementById("soundToggleBtn").addEventListener("click", (e) => {
    state.soundEnabled = !state.soundEnabled; e.target.textContent = state.soundEnabled ? "🔊" : "🔇";
  });
});
