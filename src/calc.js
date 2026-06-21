// ─── NATIVE GROUNDWORKS — CALC ENGINE ────────────────────────────────────────
import {
  HOURS_PER_DAY, CREW_OPTIONS, ECONOMY_N,
  OVERAGE, FLUFF, CY_TO_TONS,
  DIRT_CY_PER_TRUCK, DIRT_TRUCK_COST, STONE_TONS_PER_LOAD, STONE_LOAD_COST,
  PAVER_DIG_CY_PER_CREW_HR, PAVER_GRAV_TONS_PER_CREW_HR,
  PAVER_ANCHOR_DIG_CY, PAVER_ANCHOR_GRAV_TONS,
  PAVER_EXCAV_MULT_SKID, PAVER_EXCAV_MULT_HAND,
  WALL_DIG_CY_PER_CREW_HR, WALL_GRAV_TONS_PER_CREW_HR,
  WALL_ANCHOR_DIG_CY, WALL_ANCHOR_GRAV_TONS,
  WALL_EXCAV_MULT_SKID, WALL_EXCAV_MULT_HAND, WALL_TRENCH_WIDTH_FT,
  PAVER_BASE_SF, PAVER_DIG_IN, PAVER_GRAV_IN,
  PAVER_EXCAV_HRS, PAVER_GRAV_HRS, PAVER_LAY_HRS, PAVER_CUT_HRS,
  PAVER_EDGE_HRS_PER_LF, PAVER_POLY_HRS, PAVER_EDGE_DEFAULT_LF_PER_SF,
  N_EQUIP, N_HAND, N_LINEAR,
  PAVER_MULT_SKID, PAVER_MULT_HAND,
  EDGE_BAG_COST, EDGE_LF_PER_BAG,
  CUT_MULTS,
  FABRIC_WOVEN_ROLL_SF, FABRIC_WOVEN_COST, FABRIC_PATIO_OVERAGE,
  FABRIC_WALL_ROLL_LF, FABRIC_WALL_OVERAGE, FABRIC_WALL_LF_COST,
  FABRIC_NONWOVEN_PER_LF,
  CHIP_STONE_PRICE, POLY_SAND_OPTIONS, PAVER_TIERS, BORDER_TYPE,
  WALL_FIRST_COURSE_HRS_PER_LF, WALL_STACK_HRS_PER_LF_PER_CRS,
  CAP_STRAIGHT_FULLNOSE_MIN_PER_LF, CAP_STRAIGHT_STANDARD_MIN_PER_LF,
  CAP_CURVED_FULLNOSE_MIN_PER_LF, CAP_CURVED_STANDARD_MIN_PER_LF,
  WALL_BLOCKS_PER_LF, WALL_CURVED_MIN_PER_BLOCK,
  ADHESIVE_LF_PER_TUBE, ADHESIVE_COST_PER_TUBE,
  WALL_BLOCK_PRICE_SQFT, WALL_CAP_PRICE_LF, WALL_BLOCK_OVERAGE, WALL_CAP_OVERAGE,
  STEP_BLOCK_H_IN, STEP_BLOCK_D_IN, STEP_LF_PER_DAY,
  STEP_CAP_HRS_FLAT, STEP_PAVER_CUT_STD, STEP_PAVER_CUT_RAD,
  STEP_BLOCK_OVERAGE, STEP_CAP_OVERAGE, TREAD_TYPES,
  FRENCH_LF_PER_DAY_FULL, FRENCH_LF_PER_DAY_HAND,
  FRENCH_TRENCH_W, FRENCH_TRENCH_D, FRENCH_GRADE_GAP_IN,
  FRENCH_STONE_TONS_PER_LF_SINGLE, FRENCH_STONE_TONS_PER_LF_DUAL,
  FRENCH_DRAIN_STONE_PER_TON, FRENCH_TOPSOIL_PER_CY,
  DOWNSPOUT_LF_PER_DAY_EXCAV, DOWNSPOUT_LF_PER_DAY_HAND, DOWNSPOUT_HOOKUP_MAN_HRS,
  CHANNEL_HRS_PER_LF,
  SOD_LAY_SF_PER_CREW_HR, SOD_PREP_HRS_PER_SF,
  GRADE_HRS_PER_CY_HAUL, GRADE_HRS_PER_CY_ONSITE,
  MAT_PRICES, DEFAULT_MARKUP, STONE_TYPES,
  STEP_STONE_PLACE_MIN, STEP_STONE_LABOR_PER_PIECE,
} from './constants.js';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
export const fmt  = v => "$" + Math.round(v||0).toLocaleString();
export const fmtD = (v,d=1) => (+(v||0)).toFixed(d);

export function applyMarkup(cost, pct) {
  return cost * (1 + (parseFloat(pct)||0)/100);
}

function getCrew(size) {
  return CREW_OPTIONS.find(c=>c.size===size) || CREW_OPTIONS[1];
}

// ─── EXCAVATION HELPERS ───────────────────────────────────────────────────────
export function calcExcavPhase(netCY, anchorCY, anchorHrs, mult) {
  const scale = (netCY / anchorCY) ** ECONOMY_N;
  return parseFloat((anchorHrs * scale * mult).toFixed(2));
}

export function calcGravPhase(tons, anchorTons, anchorHrs, mult) {
  const scale = (tons / anchorTons) ** ECONOMY_N;
  return parseFloat((anchorHrs * scale * mult).toFixed(2));
}

export function calcDirtOut(netCY) {
  const loose = netCY * FLUFF;
  const trucks = Math.ceil(loose / DIRT_CY_PER_TRUCK);
  return {loose, trucks, cost: trucks * DIRT_TRUCK_COST};
}

export function calcStoneIn(tons) {
  const loads = Math.ceil(tons / STONE_TONS_PER_LOAD);
  return {loads, cost: loads * STONE_LOAD_COST};
}

function equipMult(hasExcav, hasSkid, skidMult, handMult) {
  if (hasExcav || hasSkid) return (hasExcav) ? 1.0 : skidMult;
  return handMult;
}

// ─── PAVER CALC ───────────────────────────────────────────────────────────────
export function calcPaver(d) {
  const {
    useTotalSqft=false, totalSqft=0, fieldSqft=0, borderSqft=0, borderPct=10,
    digDepthIn=9, gravDepthIn=6,
    hasExcavator=true, hasMiniSkid=true,
    edgeLf="", cutComplexity="simple",
    paverTier="standard", borderType="single",
    polySandOption="standard",
    crewSize=3, markupPct=DEFAULT_MARKUP,
    blockSpec="", borderSpec="",
    hrExcav=null, hrGrav=null, hrLay=null, hrCut=null, hrEdge=null, hrPoly=null,
    deliveryCost=0, disposalCost=0, rentals=[],
  } = d;

  let fieldSF = parseFloat(fieldSqft)||0;
  let borderSF = parseFloat(borderSqft)||0;
  if (useTotalSqft) {
    const tot = parseFloat(totalSqft)||0;
    borderSF = Math.round(tot*(parseFloat(borderPct)||10)/100);
    fieldSF = tot - borderSF;
  }
  const totSF = fieldSF + borderSF;
  if (!totSF) return null;

  const sfOvg = totSF * OVERAGE;
  const crew = getCrew(crewSize);
  const mult = equipMult(hasExcavator, hasMiniSkid, PAVER_MULT_SKID, PAVER_MULT_HAND);

  // Excavation
  const digDepth = parseFloat(digDepthIn)||9;
  const gravDepth = parseFloat(gravDepthIn)||6;
  const netDigCY   = (sfOvg * digDepth/12) / 27;
  const netGravCY  = (sfOvg * gravDepth/12) / 27;
  const gravTons   = netGravCY * CY_TO_TONS;
  const dirtOut    = calcDirtOut(netDigCY);
  const stoneIn    = calcStoneIn(gravTons);

  // Phase hours
  const estHrExcav = calcExcavPhase(netDigCY, PAVER_ANCHOR_DIG_CY, PAVER_EXCAV_HRS, mult);
  const estHrGrav  = calcGravPhase(gravTons, PAVER_ANCHOR_GRAV_TONS, PAVER_GRAV_HRS, mult);
  const scaleLay   = (sfOvg/PAVER_BASE_SF/OVERAGE)**N_HAND;
  const estHrLay   = parseFloat((PAVER_LAY_HRS * scaleLay).toFixed(2));
  const cutMult    = (CUT_MULTS.find(c=>c.id===cutComplexity)||{mult:1}).mult;
  const estHrCut   = parseFloat((PAVER_CUT_HRS * scaleLay * cutMult).toFixed(2));
  const edgeLfNum  = parseFloat(edgeLf)||Math.round(totSF*PAVER_EDGE_DEFAULT_LF_PER_SF);
  const estHrEdge  = parseFloat((edgeLfNum * PAVER_EDGE_HRS_PER_LF).toFixed(2));
  const estHrPoly  = parseFloat((PAVER_POLY_HRS * scaleLay).toFixed(2));

  const actHrExcav = hrExcav!==null ? +hrExcav : estHrExcav;
  const actHrGrav  = hrGrav!==null  ? +hrGrav  : estHrGrav;
  const actHrLay   = hrLay!==null   ? +hrLay   : estHrLay;
  const actHrCut   = hrCut!==null   ? +hrCut   : estHrCut;
  const actHrEdge  = hrEdge!==null  ? +hrEdge  : estHrEdge;
  const actHrPoly  = hrPoly!==null  ? +hrPoly  : estHrPoly;

  const totCrewHrs = actHrExcav+actHrGrav+actHrLay+actHrCut+actHrEdge+actHrPoly;
  const laborCost  = totCrewHrs * crewSize * crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  // Materials
  const tier   = PAVER_TIERS.find(t=>t.id===paverTier)||PAVER_TIERS[0];
  const bord   = BORDER_TYPE.find(b=>b.id===borderType)||BORDER_TYPE[1];
  const poly   = POLY_SAND_OPTIONS.find(o=>o.id===polySandOption)||POLY_SAND_OPTIONS[0];
  const ovgP=(1+(parseFloat(d.ovgPaver)||10)/100);const ovgB=(1+(parseFloat(d.ovgBorder)||10)/100);const ovgG=(1+(parseFloat(d.ovgGravel)||10)/100);
  const paverCost  = fieldSF*ovgP*tier.fieldPrice + borderSF*ovgB*tier.borderPrice*bord.mult;
  const chipTons   = (sfOvg*(1/12))/27*CY_TO_TONS;
  const chipCost   = chipTons*CHIP_STONE_PRICE;
  const gravTonsOvg = gravTons*ovgG;  // apply user overage to gravel
  const gravCost   = gravTonsOvg*(MAT_PRICES.cr6||55);
  const ovgF=(1+(parseFloat(d.ovgFabric)||10)/100);
  const fabricSF    = totSF * ovgF * FABRIC_PATIO_OVERAGE;  // user overage + fabric waste
  const fabricRolls = fabricSF / FABRIC_WOVEN_ROLL_SF; // fractional rolls used
  const fabricCost  = fabricRolls * FABRIC_WOVEN_COST;  // prorated — pay for what you use
  const polyBags   = Math.ceil(totSF/poly.covPerBag*1.05);
  const polyCost   = polyBags*(MAT_PRICES.poly_sand_per_bag||40);
  const edgeBags   = Math.ceil(edgeLfNum/EDGE_LF_PER_BAG);
  const edgeCost   = edgeBags*EDGE_BAG_COST;
  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawLabor   = laborCost;
  const rawMatl    = paverCost+chipCost+gravCost+fabricCost+polyCost+edgeCost;
  const rawDeliv   = dirtOut.cost + stoneIn.cost + (+deliveryCost||0) + (+disposalCost||0);
  const rawCost    = rawLabor + rawMatl + rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    fieldSF, borderSF, totSF, sfOvg, digDepth, gravDepth,
    netDigCY, gravTons, dirtOut, stoneIn, chipTons,
    estHrExcav, estHrGrav, estHrLay, estHrCut, estHrEdge, estHrPoly,
    actHrExcav, actHrGrav, actHrLay, actHrCut, actHrEdge, actHrPoly,
    totCrewHrs, laborCost, jobDays,
    paverCost, chipCost, gravCost, fabricCost, polyBags, polyCost,
    edgeLfNum, edgeBags, edgeCost, fabricRolls,
    rawLabor, rawMatl, rawDeliv, rawCost, clientPrice, delivPrice,
    crew, tier, bord, mult,
    equipLabel: mult===1?"Full setup":mult===PAVER_MULT_SKID?"Skid only":"Hand only",
  };
}

// ─── WALL CALC ────────────────────────────────────────────────────────────────
export function calcWall(d) {
  const {
    straightLf=0, curvedLf=0, numCourses=3,
    blockHeightIn=6,
    buriedCourses=1, baseDepthIn=8,
    wallType="retaining", capType="fullnose",
    includeCap=true, includeGeogrid=false, includeDrainPipe=false,
    hasExcavator=true, hasMiniSkid=true,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    blockSpec="", capSpec="",
    hrFirst=null, hrStack=null, hrCap=null, hrTrench=null, hrGrav=null,
    deliveryCost=0, disposalCost=0, rentals=[],
  } = d;

  const straightLF = parseFloat(straightLf)||0;
  const curvedLF   = parseFloat(curvedLf)||0;
  const totalLF    = straightLF + curvedLF;
  if (!totalLF) return null;

  const crew     = getCrew(crewSize);
  const courses  = parseInt(numCourses)||3;
  const blkH     = parseFloat(blockHeightIn)||6;
  const buried   = parseInt(buriedCourses)||1;
  const baseIn   = parseFloat(baseDepthIn)||8;
  const digDepthIn = (buried * blkH) + baseIn;
  const gravDepthIn = baseIn;

  // Trench excavation (CY/ton based)
  const trenchSF  = totalLF * WALL_TRENCH_WIDTH_FT * OVERAGE;
  const netDigCY  = (trenchSF * digDepthIn/12) / 27;
  const netGravCY = (trenchSF * gravDepthIn/12) / 27;
  const gravTons  = netGravCY * CY_TO_TONS;
  const dirtOut   = calcDirtOut(netDigCY);
  const stoneIn   = calcStoneIn(gravTons);
  const trenchMult = equipMult(hasExcavator, hasMiniSkid, WALL_EXCAV_MULT_SKID, WALL_EXCAV_MULT_HAND);
  const estHrTrench = calcExcavPhase(netDigCY, WALL_ANCHOR_DIG_CY, WALL_ANCHOR_DIG_CY/WALL_DIG_CY_PER_CREW_HR*0.43, trenchMult);
  const estHrGravWall = calcGravPhase(gravTons, WALL_ANCHOR_GRAV_TONS, WALL_ANCHOR_GRAV_TONS/WALL_GRAV_TONS_PER_CREW_HR*0.57, trenchMult);

  // Block work
  const estHrFirst = parseFloat((totalLF * WALL_FIRST_COURSE_HRS_PER_LF).toFixed(2));
  const stackCrs   = Math.max(0, courses-1);
  const estHrStack = parseFloat((totalLF * stackCrs * WALL_STACK_HRS_PER_LF_PER_CRS).toFixed(2));

  // Cap labor — straight and curved separately
  let estHrCap = 0;
  if (includeCap) {
    const sMin = capType==="fullnose" ? CAP_STRAIGHT_FULLNOSE_MIN_PER_LF : CAP_STRAIGHT_STANDARD_MIN_PER_LF;
    const cMin = capType==="fullnose" ? CAP_CURVED_FULLNOSE_MIN_PER_LF   : CAP_CURVED_STANDARD_MIN_PER_LF;
    estHrCap = parseFloat(((straightLF*sMin + curvedLF*cMin)/60).toFixed(2));
  }

  // Curved block cutting (only sitting wall where both sides visible)
  let curvedBlockHrs = 0;
  if (curvedLF > 0 && wallType==="sitting") {
    curvedBlockHrs = parseFloat((curvedLF * WALL_BLOCKS_PER_LF * courses * WALL_CURVED_MIN_PER_BLOCK/60).toFixed(2));
  }

  const actHrTrench = hrTrench!==null ? +hrTrench : estHrTrench;
  const actHrGravW  = hrGrav!==null   ? +hrGrav   : estHrGravWall;
  const actHrFirst  = hrFirst!==null  ? +hrFirst  : estHrFirst;
  const actHrStack  = hrStack!==null  ? +hrStack  : estHrStack;
  const actHrCap    = hrCap!==null    ? +hrCap    : estHrCap;

  const totCrewHrs = actHrTrench+actHrGravW+actHrFirst+actHrStack+actHrCap+curvedBlockHrs;
  const laborCost  = totCrewHrs * crewSize * crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  // Materials
  const wallFaceSF = totalLF * courses * (blkH/12); // ALL courses ordered — buried or not
  const blockOvgPct = parseFloat(d.ovgBlock)>=0 ? parseFloat(d.ovgBlock) : WALL_BLOCK_OVERAGE;
  const capOvgPct   = parseFloat(d.ovgCap)>=0   ? parseFloat(d.ovgCap)   : WALL_CAP_OVERAGE;
  const gravOvgPctW = parseFloat(d.ovgGravel)>=0 ? parseFloat(d.ovgGravel): 10;
  const blockSF    = wallFaceSF * (1+blockOvgPct/100);
  const blockCost  = blockSF * (MAT_PRICES.wall_block_per_sqft||17.50);
  const capLF      = includeCap ? totalLF*(1+capOvgPct/100) : 0;
  const capCost    = capLF*(MAT_PRICES.wall_cap_per_lf||7.50);
  const adhesiveTubes = Math.ceil((totalLF*courses)/ADHESIVE_LF_PER_TUBE);
  const adhesiveCost  = adhesiveTubes*ADHESIVE_COST_PER_TUBE;
  const geogridCost   = includeGeogrid ? totalLF*2.40 : 0;
  const drainCost     = includeDrainPipe ? totalLF*2.50 : 0;
  const fabricCost    = totalLF * FABRIC_WALL_LF_COST;  // $0.95/LF — straight run, full 6ft width
  const rentalCost    = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = blockCost+capCost+adhesiveCost+geogridCost+drainCost+fabricCost;
  const rawDeliv = dirtOut.cost+stoneIn.cost+(+deliveryCost||0)+(+disposalCost||0);
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    straightLF, curvedLF, totalLF, courses, buried, digDepthIn, gravDepthIn,
    netDigCY, gravTons, dirtOut, stoneIn,
    estHrTrench, estHrGravWall: estHrGravWall, estHrFirst, estHrStack, estHrCap, curvedBlockHrs,
    actHrTrench, actHrGravW, actHrFirst, actHrStack, actHrCap,
    totCrewHrs, laborCost, jobDays,
    wallFaceSF, blockSF, blockCost, capLF, capCost,
    adhesiveTubes, adhesiveCost, geogridCost, drainCost, fabricCost,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
  };
}

// ─── STEPS CALC ───────────────────────────────────────────────────────────────
export function calcSteps(d) {
  const {
    stepType="standard", numRisers=3, baseWidthFt=6,
    hasLanding=false, landingWidthFt=0, landingDepthFt=0,
    isRadius=false, treadType="wall_cap",
    crewSize=3, markupPct=DEFAULT_MARKUP,
    blockSpec="", capSpec="", location="",
    hrBlock=null, hrCap=null,
    rentals=[],
  } = d;

  const N     = parseInt(numRisers)||3;
  const baseW = parseFloat(baseWidthFt)||6;
  const BLOCK_H = STEP_BLOCK_H_IN/12;
  const BLOCK_D = 10/12;
  const totalRun = N * BLOCK_D;

  let totalBlockSqft=0, totalCapLf=0, totalBuildLf=0;

  for (let i=1; i<=N; i++) {
    const courseW = stepType==="wraparound" ? Math.max(0, baseW-(i-1)*2) : baseW;
    if (courseW<=0) continue;
    const sideDepth = totalRun-(i-1)*BLOCK_D;
    totalBlockSqft += courseW*BLOCK_H + 2*sideDepth*BLOCK_H;
    totalCapLf += courseW;
    totalBuildLf += courseW + 2*sideDepth;
  }

  // Landing adds block on two sides at full height
  const landW = parseFloat(landingWidthFt)||0;
  const landD = parseFloat(landingDepthFt)||0;
  let landingBlockSqft=0, landingCapLf=0, landingPaverSF=0;
  if (hasLanding && landW>0 && landD>0) {
    const landingHeight = N * BLOCK_H;
    landingBlockSqft = 2 * (landD * landingHeight);  // two side walls
    landingCapLf = landW;
    landingPaverSF = landW * landD;
    totalBuildLf += landW + 2*landD;
  }

  const blockWithOvg = (totalBlockSqft+landingBlockSqft)*(1+STEP_BLOCK_OVERAGE/100);
  const capWithOvg   = (totalCapLf+landingCapLf)*(1+STEP_CAP_OVERAGE/100);

  const estHrBlock = parseFloat((totalBuildLf*(HOURS_PER_DAY/STEP_LF_PER_DAY)).toFixed(2));
  const estHrCap   = STEP_CAP_HRS_FLAT;
  const paverCuts  = (stepType==="radius"||isRadius) ? STEP_PAVER_CUT_RAD : STEP_PAVER_CUT_STD;

  const actHrBlock = hrBlock!==null ? +hrBlock : estHrBlock;
  const actHrCap   = hrCap!==null   ? +hrCap   : estHrCap;

  const totCrewHrs = actHrBlock+actHrCap+paverCuts;
  const crew       = getCrew(crewSize);
  const laborCost  = totCrewHrs*crewSize*crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  // Tread material
  const tread = TREAD_TYPES.find(t=>t.id===treadType)||TREAD_TYPES[0];
  let treadCost=0;
  if (tread.id==="wall_cap")  treadCost = capWithOvg*(MAT_PRICES.wall_cap_per_lf||7.50);
  if (tread.id==="precast")   treadCost = (N+(hasLanding?1:0))*105;
  if (tread.id==="bluestone") treadCost = (totalCapLf+landingCapLf)*1.10*25;

  const blockCost     = blockWithOvg*(MAT_PRICES.wall_block_per_sqft||17.50);
  const adhesiveTubes = Math.ceil(blockWithOvg/15);
  const adhesiveCost  = adhesiveTubes*ADHESIVE_COST_PER_TUBE;
  const gravelCY      = (totalBuildLf*BLOCK_H*BLOCK_D)/27*1.10;
  const gravelTons    = gravelCY*CY_TO_TONS;
  const stoneIn       = calcStoneIn(gravelTons);
  const landingPaverCost = landingPaverSF>0 ? landingPaverSF*5.50 : 0;
  const rentalCost    = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = blockCost+treadCost+adhesiveCost+landingPaverCost;
  const rawDeliv = stoneIn.cost;
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    N, baseW, totalRun, totalBuildLf,
    totalBlockSqft, blockWithOvg, totalCapLf, capWithOvg,
    landingBlockSqft, landingPaverSF,
    gravelTons, stoneIn,
    estHrBlock, estHrCap, paverCuts,
    actHrBlock, actHrCap,
    totCrewHrs, laborCost, jobDays,
    blockCost, treadCost, adhesiveTubes, adhesiveCost, landingPaverCost,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
  };
}

// ─── DRAINAGE CALC ────────────────────────────────────────────────────────────
export function calcDrainage(d) {
  const {
    drainType="french",
    lf=0, numPipes=1, numHookups=0,
    hasExcavator=true,
    dischargeType="popup", dischargeLf=0, dischargeQty=0,
    dischargeHrManual=null,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    hrManual=null, rentals=[],
  } = d;

  const LF    = parseFloat(lf)||0;
  const crew  = getCrew(crewSize);
  if (!LF && drainType!=="channel") return null;

  let estHrs=0, matCost=0, stoneTons=0, stoneIn={loads:0,cost:0};

  if (drainType==="french") {
    const mult = hasExcavator ? 1.0 : FRENCH_LF_PER_DAY_FULL/FRENCH_LF_PER_DAY_HAND;
    const scale = (LF/100)**ECONOMY_N;
    estHrs = parseFloat((10 * scale * mult).toFixed(2));
    stoneTons = LF * (numPipes>=2 ? FRENCH_STONE_TONS_PER_LF_DUAL : FRENCH_STONE_TONS_PER_LF_SINGLE) * OVERAGE;
    stoneIn = calcStoneIn(stoneTons);
    const pipes = parseInt(numPipes)||1;
    const pipeCost = LF*OVERAGE*pipes*2.50;
    const fabricCost = LF*OVERAGE*FABRIC_NONWOVEN_PER_LF;
    const stoneMat = stoneTons * FRENCH_DRAIN_STONE_PER_TON;
    matCost = pipeCost+fabricCost+stoneMat;
  } else if (drainType==="downspout") {
    const lf_per_day = hasExcavator ? DOWNSPOUT_LF_PER_DAY_EXCAV : DOWNSPOUT_LF_PER_DAY_HAND;
    const scale = (LF/200)**ECONOMY_N;
    estHrs = parseFloat(((200/lf_per_day)*HOURS_PER_DAY*scale).toFixed(2));
    const hookupHrs = (parseInt(numHookups)||0) * DOWNSPOUT_HOOKUP_MAN_HRS / crewSize;
    estHrs += hookupHrs;
    matCost = LF*OVERAGE*2.50 + (parseInt(numHookups)||0)*11;
  } else if (drainType==="channel") {
    const channelLF = parseFloat(lf)||0;
    estHrs = parseFloat((channelLF * CHANNEL_HRS_PER_LF).toFixed(2));
    matCost = channelLF * 18;
  }

  // Discharge routing
  let dischargeHrs = 0, dischargeMat = 0;
  if (dischargeType==="popup") {
    dischargeHrs = 0.5;
    dischargeMat = (parseInt(dischargeQty)||1)*20 + (parseInt(dischargeQty)||1)*11;
  } else if (dischargeType==="culvert") {
    dischargeHrs = dischargeHrManual!==null ? +dischargeHrManual : 1.0;
    dischargeMat = parseFloat(dischargeLf||0)*2.50 + (parseInt(dischargeQty)||2)*11;
  } else if (dischargeType==="daylight") {
    dischargeHrs = dischargeHrManual!==null ? +dischargeHrManual : 1.0;
    dischargeMat = 0;  // river stone pulled from stones scope
  } else {
    dischargeHrs = dischargeHrManual!==null ? +dischargeHrManual : 0;
  }

  const actHrs       = hrManual!==null ? +hrManual : estHrs;
  const totCrewHrs   = actHrs + dischargeHrs;
  const laborCost    = totCrewHrs*crewSize*crew.rate;
  const jobDays      = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));
  const rentalCost   = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = matCost+dischargeMat;
  const rawDeliv = stoneIn.cost;
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    LF, estHrs, actHrs, dischargeHrs, totCrewHrs, laborCost, jobDays,
    stoneTons, stoneIn, matCost, dischargeMat,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
  };
}

// ─── SOD CALC ─────────────────────────────────────────────────────────────────
export function calcSod(d) {
  const {
    sqft=0, palletSize="600",
    topsoilNeeded=false, topsoilCY="",
    deliveryCost=0, soilRemovalCost=0,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    hrPrep=null, hrLay=null, rentals=[],
  } = d;

  const sf   = parseFloat(sqft)||0;
  if (!sf) return null;
  const crew = getCrew(crewSize);
  const pSize = parseInt(palletSize)||600;
  const pPrice = pSize===500 ? 159 : 179;
  const pallets = Math.ceil(sf/pSize);
  const sodCost = pallets*pPrice;

  const estHrLay  = parseFloat((sf/SOD_LAY_SF_PER_CREW_HR).toFixed(2));
  const estHrPrep = parseFloat((sf*SOD_PREP_HRS_PER_SF).toFixed(2));
  const actHrLay  = hrLay!==null  ? +hrLay  : estHrLay;
  const actHrPrep = hrPrep!==null ? +hrPrep : estHrPrep;
  const totCrewHrs = actHrLay+actHrPrep;
  const laborCost  = totCrewHrs*crewSize*crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  const tsCY = topsoilNeeded ? parseFloat(topsoilCY)||0 : 0;
  const topsoilCost = tsCY*35;
  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = sodCost+topsoilCost;
  const rawDeliv = parseFloat(deliveryCost)||0;
  const rawExtra = parseFloat(soilRemovalCost)||0;
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv+rawExtra, markupPct));

  return {
    sf, pallets, pSize, pPrice, sodCost, tsCY, topsoilCost,
    estHrLay, estHrPrep, actHrLay, actHrPrep,
    totCrewHrs, laborCost, jobDays,
    rawMatl, rawDeliv, rawExtra, rawCost, clientPrice, delivPrice, crew,
  };
}

// ─── EXCAV + GRADING CALC ─────────────────────────────────────────────────────
export function calcExcavGrade(d) {
  const {
    mode="grade",  // "sodcut" | "grade" | "deep"
    sqft=0,
    sodCutDepthIn=1,
    gradeDepthIn=3, materialOnSite=false,
    deepDigIn=0, deepGravIn=0,
    hasExcavator=true, hasMiniSkid=true,
    topsoilNeeded=false, topsoilCY="",
    deliveryCost=0, disposalCost=0,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    hrManual=null, rentals=[],
  } = d;

  const sf   = parseFloat(sqft)||0;
  if (!sf) return null;
  const crew = getCrew(crewSize);

  let estHrs=0, netDigCY=0, gravTons=0;
  let dirtOut={loose:0,trucks:0,cost:0}, stoneIn={loads:0,cost:0};

  if (mode==="sodcut") {
    const depKey = parseInt(sodCutDepthIn)<=1 ? 1 : 2;
    const equipKey = (hasExcavator&&hasMiniSkid) ? "full" : hasMiniSkid ? "skid" : "hand";
    const sfPerHr = {full:{1:800,2:550},skid:{1:500,2:300},hand:{1:250,2:150}}[equipKey][depKey];
    estHrs = parseFloat((sf/sfPerHr).toFixed(2));
    netDigCY = (sf*OVERAGE*sodCutDepthIn/12/2/27); // light cut
    dirtOut = calcDirtOut(netDigCY);
  } else if (mode==="grade") {
    const rate = materialOnSite ? GRADE_HRS_PER_CY_ONSITE : GRADE_HRS_PER_CY_HAUL;
    const depFt = parseFloat(gradeDepthIn)||3;
    netDigCY = (sf*OVERAGE*depFt/12)/27;
    const scale = (netDigCY/18)**ECONOMY_N;
    estHrs = parseFloat((18*rate*scale).toFixed(2));
    dirtOut = calcDirtOut(netDigCY);
  } else {
    // deep excav
    const mult = equipMult(hasExcavator, hasMiniSkid, DEEP_EXCAV_MULT_SKID||2.25, 6.0);
    const digIn = parseFloat(deepDigIn)||0;
    const gravIn = parseFloat(deepGravIn)||0;
    netDigCY  = (sf*OVERAGE*digIn/12)/27;
    const gravCY = (sf*OVERAGE*gravIn/12)/27;
    gravTons = gravCY*CY_TO_TONS;
    dirtOut   = calcDirtOut(netDigCY);
    stoneIn   = calcStoneIn(gravTons);
    const digHrs  = calcExcavPhase(netDigCY, PAVER_ANCHOR_DIG_CY, PAVER_EXCAV_HRS*0.43, mult);
    const gravHrs = calcGravPhase(gravTons, PAVER_ANCHOR_GRAV_TONS, PAVER_GRAV_HRS*0.57, mult);
    estHrs = parseFloat((digHrs+gravHrs).toFixed(2));
  }

  const tsCY = topsoilNeeded ? parseFloat(topsoilCY)||0 : 0;
  const topsoilCost = tsCY*35;
  const actHrs = hrManual!==null ? +hrManual : estHrs;
  const totCrewHrs = actHrs;
  const laborCost  = totCrewHrs*crewSize*crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));
  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = topsoilCost;
  const rawDeliv = dirtOut.cost+stoneIn.cost+(+deliveryCost||0)+(+disposalCost||0);
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    sf, mode, netDigCY, gravTons, dirtOut, stoneIn, tsCY, topsoilCost,
    estHrs, actHrs, totCrewHrs, laborCost, jobDays,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
  };
}

// ─── STONES CALC ──────────────────────────────────────────────────────────────
export function calcStones(d) {
  const {
    layers=[], steppingStones=[], boulders=0,
    hasExcavator=true, hasMiniSkid=true,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    deliveryCost=0, disposalCost=0,
    hrManual=null, rentals=[],
  } = d;

  const crew = getCrew(crewSize);
  let totalManHrs=0, totalTons=0, totalStoneLoads=0;
  let totalDirtCY=0, totalFabricSF=0, totalMatCost=0;

  // Layers (river rock, gravel beds, dry creek)
  const layerResults = layers.map(l => {
    if (!l.sf || !l.depth_in || !l.stoneType) return null;
    const sf     = parseFloat(l.sf)||0;
    const depIn  = parseFloat(l.depth_in)||3;
    const digIn  = parseFloat(l.dig_in)||0;
    const stype  = STONE_TYPES.find(s=>s.id===l.stoneType)||STONE_TYPES[0];
    const stoneCY = (sf*OVERAGE*depIn/12)/27;
    const tons    = stoneCY*CY_TO_TONS;
    const installManHrs = tons/stype.tonsPerManHr;
    const fabricSF = sf*OVERAGE;
    const fabricCost = fabricSF*0.158;
    const stoneCost  = tons*stype.pricePerTon;
    let digManHrs=0, digCY=0;
    if (digIn>0) {
      digCY = (sf*OVERAGE*digIn/12)/27;
      const mult = equipMult(hasExcavator,hasMiniSkid,PAVER_EXCAV_MULT_SKID,PAVER_EXCAV_MULT_HAND);
      const digCrewHrs = calcExcavPhase(digCY,PAVER_ANCHOR_DIG_CY,PAVER_EXCAV_HRS*0.43,mult);
      digManHrs = digCrewHrs*crewSize;
    }
    const dirtOut = calcDirtOut(digCY);
    totalManHrs   += installManHrs+digManHrs;
    totalTons     += tons;
    totalDirtCY   += digCY;
    totalFabricSF += fabricSF;
    totalMatCost  += stoneCost+fabricCost;
    return {sf, depIn, digIn, tons, installManHrs, digManHrs, fabricCost, stoneCost, dirtOut, stype};
  }).filter(Boolean);

  // Stepping stones
  const ssResults = steppingStones.map(ss => {
    const qty  = parseInt(ss.qty)||0;
    const base = ss.base||"sand"; // "sand" | "stone" | "surface"
    const areaFt = parseFloat(ss.area)||0;
    const placeManHrs = qty*STEP_STONE_PLACE_MIN/60;
    let prepManHrs=0, baseTons=0, digCY=0, fabricSF=0;
    if (base==="stone" && areaFt>0) {
      const digIn = parseFloat(ss.dig_in)||4;
      const baseIn = parseFloat(ss.base_in)||3;
      digCY = (areaFt*OVERAGE*digIn/12)/27;
      const baseCY = (areaFt*OVERAGE*baseIn/12)/27;
      baseTons = baseCY*CY_TO_TONS;
      fabricSF = areaFt*OVERAGE;
      const mult = equipMult(hasExcavator,hasMiniSkid,PAVER_EXCAV_MULT_SKID,PAVER_EXCAV_MULT_HAND);
      prepManHrs = calcExcavPhase(digCY,PAVER_ANCHOR_DIG_CY,PAVER_EXCAV_HRS*0.43,mult)*crewSize;
      totalDirtCY  += digCY;
      totalTons    += baseTons;
      totalFabricSF += fabricSF;
    }
    const totalSSManHrs = placeManHrs+prepManHrs;
    const baseCost  = baseTons*60;
    const fabricCost = fabricSF*0.158;
    totalManHrs  += totalSSManHrs;
    totalMatCost += baseCost+fabricCost;
    return {qty, base, placeManHrs, prepManHrs, totalSSManHrs, baseTons, digCY, baseCost, fabricCost};
  });

  // Boulders
  const boulderQty = parseInt(boulders)||0;
  if (boulderQty>0) {
    totalManHrs  += boulderQty*0.75;
    totalMatCost += boulderQty*200;
  }

  const dirtOut  = calcDirtOut(totalDirtCY);
  const loads    = Math.ceil(totalTons/STONE_TONS_PER_LOAD);
  const stoneIn  = {loads, cost:loads*STONE_LOAD_COST};
  const actHrs   = hrManual!==null ? +hrManual : parseFloat((totalManHrs/crewSize).toFixed(2));
  const laborCost = actHrs*crewSize*crew.rate;
  const jobDays   = parseFloat((actHrs/HOURS_PER_DAY).toFixed(2));
  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = totalMatCost;
  const rawDeliv = dirtOut.cost+stoneIn.cost+(+deliveryCost||0)+(+disposalCost||0);
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    layerResults, ssResults, boulderQty,
    totalManHrs, totalTons, totalDirtCY, totalFabricSF, totalMatCost,
    dirtOut, stoneIn, actHrs, laborCost, jobDays,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
  };
}


