import React,{useState,useCallback,useEffect} from"react";
import {C,SCOPE_TYPES,CREW_OPTIONS,PAVER_TIERS,BORDER_TYPE,POLY_SAND_OPTIONS,CUT_MULTS,EDGING_TYPES,PLANT_TYPES,STONE_TYPES,LIGHT_FIXTURES,WIRE_ALLOTMENTS,PRESET_ITEMS,DISCHARGE_OPTIONS,TREAD_TYPES,STEP_TYPES,QUOTE_SHEET_URL,HOURS_PER_DAY,SOD_PALLET_500_COST,SOD_PALLET_600_COST,PLANT_MARKUP_PCT,COMPOST_PRICE_CY,COMPOST_SCOOPS_PER_CY,FERT_HANDFULS_PER_BAG,MULCH_PRICE_CY,MULCH_INSTALL_MAN_HR_CY,MULCH_CLEANUP_MAN_HR_CY,SNAPSHOT_SQFT_PER_CAN,SNAPSHOT_COST_PER_CAN,SNAPSHOT_MAN_HR_PER_CAN,GROOVE_CUT_LF_PER_HR,LIGHT_MAN_HR_RATE,LIGHT_CREW_SIZE,IRR_HRS_PER_ZONE_MACHINE,IRR_HRS_PER_ZONE_HAND,STEP_STONE_PLACE_MIN,BOULDER_PRICE_EACH,PAVER_EDGE_DEFAULT_LF_PER_SF,FRENCH_FINISH_SOD_CREW_HRS_PER_LF,FRENCH_FINISH_SEED_CREW_HRS_PER_LF,FRENCH_FINISH_TOPSOIL_MAN_HRS_PER_CY,FRENCH_DRAIN_STONE_PER_TON,FRENCH_LF_PER_DAY_FULL} from"./constants.js";
import {fmt,fmtD,applyMarkup,calcPaver,calcWall,calcSteps,calcDrainage,calcSod,calcExcavGrade,calcStones} from"./calc.js";
const DM=15;

const Label=({children,color})=><div style={{color:color||C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.1em",fontWeight:600,marginBottom:4}}>{children}</div>;
const Row2=({children,gap=8})=><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap}}>{children}</div>;
const Row3=({children})=><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>{children}</div>;
function Inp({label,value,onChange,type="text",suffix,mono,small,placeholder}){return<div>{label&&<Label>{label}</Label>}<div style={{position:"relative"}}><input type={type} value={value??""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{width:"100%",padding:suffix?(small?"5px 28px 5px 8px":"8px 36px 8px 10px"):(small?"5px 8px":"8px 10px"),borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:small?11:13,fontFamily:mono?C.mono:"inherit",boxSizing:"border-box",outline:"none"}}/>{suffix&&<span style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",color:C.muted,fontSize:10,pointerEvents:"none"}}>{suffix}</span>}</div></div>;}
function Seg({options,value,onChange,small,wrap}){return<div style={{display:"flex",gap:4,flexWrap:wrap?"wrap":"nowrap"}}>{options.map(opt=>{const id=opt.id??opt.size;const active=value===id||value===opt.size;return<button key={id} onClick={()=>onChange(id)} style={{padding:small?"3px 7px":"6px 10px",borderRadius:6,border:"1px solid "+(active?C.accent:C.border),background:active?C.accent+"22":"transparent",color:active?C.accent:C.muted,fontSize:small?10:12,fontWeight:active?700:400,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}><div>{opt.label}</div>{opt.sub&&!small&&<div style={{fontSize:9,opacity:0.7}}>{opt.sub}</div>}</button>;})}  </div>;}
function Toggle({label,checked,onChange}){return<button onClick={()=>onChange(!checked)} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:6,border:"1px solid "+(checked?C.accent:C.border),background:checked?C.accent+"18":"transparent",cursor:"pointer",width:"100%",textAlign:"left"}}><span style={{width:14,height:14,borderRadius:3,border:"2px solid "+(checked?C.accent:C.border),background:checked?C.accent:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{checked&&<span style={{color:C.bg,fontSize:9,fontWeight:900}}>v</span>}</span><span style={{color:checked?C.text:C.muted,fontSize:12}}>{label}</span></button>;}
function Sec({title,icon,children,defaultOpen=true,accent}){const[open,setOpen]=useState(defaultOpen);return<div style={{borderBottom:"1px solid "+C.faint}}><button onClick={()=>setOpen(o=>!o)} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 14px",background:accent?C.accent+"11":C.card,border:"none",cursor:"pointer",textAlign:"left"}}><span style={{color:accent?C.accent:C.text,fontWeight:700,fontSize:12}}>{icon&&<span style={{marginRight:6}}>{icon}</span>}{title}</span><span style={{color:C.muted,fontSize:10}}>{open?"^":"v"}</span></button>{open&&<div style={{padding:"10px 14px",display:"flex",flexDirection:"column",gap:10,background:C.surface}}>{children}</div>}</div>;}
function SL({label,value,color,bold}){return<div style={{display:"flex",justifyContent:"space-between",padding:"2px 0"}}><span style={{color:C.muted,fontSize:11}}>{label}</span><span style={{color:color||C.text,fontSize:12,fontFamily:C.mono,fontWeight:bold?700:400}}>{value}</span></div>;}
function PhaseRow({label,est,act,onOverride,color}){const[ed,setEd]=useState(false);const[v,setV]=useState("");const ov=act!==est;return<div style={{display:"flex",alignItems:"center",gap:6,padding:"4px 0",borderBottom:"0.5px solid "+C.faint}}><div style={{flex:1,fontSize:11,color:color||C.muted}}>{label}</div><div style={{fontSize:10,color:C.muted,minWidth:40,textAlign:"right"}}>{fmtD(est,1)}h</div>{ed?<input type="number" step="0.5" value={v} autoFocus onChange={e=>setV(e.target.value)} onBlur={()=>{onOverride(v===""?null:parseFloat(v));setEd(false);}} style={{width:52,padding:"2px 6px",borderRadius:4,border:"1px solid "+C.accent,background:C.surface,color:C.accent,fontSize:11,textAlign:"center"}}/>:<button onClick={()=>{setV(ov?String(act):"");setEd(true);}} style={{width:52,padding:"2px 6px",borderRadius:4,border:"1px solid "+(ov?C.accent:C.border),background:ov?C.accent+"22":"transparent",color:ov?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>{ov?fmtD(act,1)+"h":"edit"}</button>}<span style={{fontSize:10,color:C.muted}}>h</span></div>;}
function MU({markupPct,rawCost,onChange}){const mu=parseFloat(markupPct)||DM;return<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}><Label>Markup</Label><div style={{display:"flex",gap:4}}>{[10,15,20,25].map(p=><button key={p} onClick={()=>onChange(p)} style={{padding:"2px 7px",borderRadius:5,border:"1px solid "+(mu===p?C.accent:C.border),background:mu===p?C.accent+"22":"transparent",color:mu===p?C.accent:C.muted,fontSize:10,cursor:"pointer"}}>{p}%</button>)}<input type="number" value={markupPct} onChange={e=>onChange(e.target.value)} style={{width:40,padding:"2px 4px",borderRadius:5,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:10,textAlign:"center"}}/></div></div><div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:C.muted,fontSize:11}}>Client price</span><span style={{color:C.accent,fontSize:16,fontFamily:C.mono,fontWeight:900}}>{fmt(Math.round(applyMarkup(rawCost||0,mu)))}</span></div></div>;}
function Rentals({rentals,onChange}){const add=()=>onChange([...(rentals||[]),{id:Date.now(),desc:"",cost:""}]);const upd=(id,k,v)=>onChange((rentals||[]).map(r=>r.id===id?{...r,[k]:v}:r));const del=(id)=>onChange((rentals||[]).filter(r=>r.id!==id));return<div><div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><Label>Rentals</Label><button onClick={add} style={{fontSize:10,color:C.accent,background:"none",border:"none",cursor:"pointer"}}>+ Add</button></div>{(rentals||[]).map(r=><div key={r.id} style={{display:"flex",gap:6,marginBottom:4}}><div style={{flex:2}}><Inp value={r.desc} onChange={v=>upd(r.id,"desc",v)} placeholder="e.g. Plate compactor" small/></div><div style={{flex:1}}><Inp value={r.cost} onChange={v=>upd(r.id,"cost",v)} type="number" suffix="$" mono small/></div><button onClick={()=>del(r.id)} style={{color:C.danger,background:"none",border:"none",cursor:"pointer"}}>x</button></div>)}</div>;}
function AddBtn({onClick,label,disabled}){return<button onClick={onClick} disabled={!!disabled} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:disabled?C.border:C.accent,color:disabled?C.muted:C.bg,fontWeight:900,fontSize:14,cursor:disabled?"not-allowed":"pointer",marginTop:4}}>{label}</button>;}
function ET({d,set,sc=false}){return<div style={{display:"flex",flexDirection:"column",gap:4}}><Toggle label="Kubota U27 Excavator ($350/day)" checked={!!d.hasExcavator} onChange={v=>set("hasExcavator",v)}/><Toggle label="Bobcat MT100 Skid Steer ($300/day)" checked={!!d.hasMiniSkid} onChange={v=>set("hasMiniSkid",v)}/>{sc&&<Toggle label="Sod Cutter ($100/day)" checked={!!d.hasSodCutter} onChange={v=>set("hasSodCutter",v)}/>}</div>;}
function DB({cyOut,tonsIn,tc,dc,onTC,onDC}){const t=cyOut>0?Math.ceil(cyOut/4):0;const l=tonsIn>0?Math.ceil(tonsIn/5):0;return<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><Label>Delivery and Disposal</Label>{cyOut>0&&<SL label={"Soil out: "+fmtD(cyOut,1)+" CY = "+t+" truck"+(t!==1?"s":"")} value={fmt(t*(parseFloat(tc)||200))}/>}{tonsIn>0&&<SL label={"Material in: "+fmtD(tonsIn,1)+" tons = "+l+" load"+(l!==1?"s":"")} value={fmt(l*(parseFloat(dc)||100))}/>}<Row2><Inp label="$/truck" value={tc} onChange={onTC} type="number" suffix="$" mono small/><Inp label="$/load" value={dc} onChange={onDC} type="number" suffix="$" mono small/></Row2></div>;}
function MatDelivInp({value,onChange,placeholder}){return<div style={{marginTop:4}}><Inp label="Material Delivery ($) — folds into Delivery line item" value={value} onChange={onChange} type="number" suffix="$" mono placeholder={placeholder||"pavers, block, pipe, etc."}/></div>;}

// ─── SEGMENT ENGINE ─────────────────────────────────────────────────────────
function useSegments(defaultSeg){
  const[segs,setSegs]=useState([{...defaultSeg,_id:1,_label:"Segment 1",_open:true}]);
  const[nextId,setNextId]=useState(2);
  const add=()=>{
    const last=segs[segs.length-1];
    setSegs(s=>[...s,{...last,_id:nextId,_label:"Segment "+nextId,_open:true}]);
    setNextId(n=>n+1);
  };
  const remove=(id)=>setSegs(s=>s.length>1?s.filter(x=>x._id!==id):s);
  const update=(id,k,v)=>setSegs(s=>s.map(x=>x._id===id?{...x,[k]:v}:x));
  const toggle=(id)=>setSegs(s=>s.map(x=>x._id===id?{...x,_open:!x._open}:x));
  const setLabel=(id,v)=>setSegs(s=>s.map(x=>x._id===id?{...x,_label:v}:x));
  return{segs,add,remove,update,toggle,setLabel};
}

function SegHeader({seg,onToggle,onRemove,onLabelChange,summary,price,canRemove}){
  const[editLabel,setEditLabel]=useState(false);
  return<div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",background:C.card,borderRadius:seg._open?0:7,cursor:"pointer",border:"1px solid "+(seg._open?C.accent:C.border),borderBottom:seg._open?"none":"1px solid "+(seg._open?C.accent:C.border)}}>
    <button onClick={onToggle} style={{flex:1,display:"flex",alignItems:"center",gap:8,background:"none",border:"none",cursor:"pointer",textAlign:"left"}}>
      <span style={{color:C.muted,fontSize:12}}>{seg._open?"v":">"}</span>
      {editLabel
        ?<input value={seg._label} onChange={e=>onLabelChange(e.target.value)} onBlur={()=>setEditLabel(false)} autoFocus onClick={e=>e.stopPropagation()} style={{flex:1,padding:"2px 6px",borderRadius:4,border:"1px solid "+C.accent,background:C.surface,color:C.text,fontSize:12,fontWeight:600}}/>
        :<span style={{flex:1,color:C.text,fontSize:12,fontWeight:600}} onDoubleClick={e=>{e.stopPropagation();setEditLabel(true);}}>{seg._label}</span>
      }
      {!seg._open&&summary&&<span style={{color:C.muted,fontSize:11}}>{summary}</span>}
    </button>
    {price!=null&&!seg._open&&<span style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:13}}>{fmt(price)}</span>}
    {canRemove&&<button onClick={e=>{e.stopPropagation();onRemove();}} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:14,padding:"0 4px"}}>x</button>}
  </div>;
}

// ─── PAVER BUILDER ───────────────────────────────────────────────────────────
const PAVER_SEG_DEFAULT={useTotalSqft:false,totalSqft:"",fieldSqft:"",borderSqft:"",borderPct:"10",digDepthIn:"9",gravDepthIn:"6",hasExcavator:true,hasMiniSkid:true,edgeLf:"",cutComplexity:"simple",paverTier:"standard",borderType:"single",polySandOption:"standard",crewSize:3,markupPct:DM,blockSpec:"",borderSpec:"",hrExcav:null,hrGrav:null,hrLay:null,hrCut:null,hrEdge:null,hrPoly:null,tc:200,dc:100,matDelivCost:"",excavDays:"",skidDays:"",ovgPaver:10,ovgBorder:10,ovgGravel:10,ovgFabric:10};
function PaverBuilder({onAdd}){
  const{segs,add,remove,update,toggle,setLabel}=useSegments(PAVER_SEG_DEFAULT);
  const[markupPct,setMarkupPct]=useState(DM);
  const[splitMode,setSplitMode]=useState(false);
  const set=(id,k,v)=>update(id,k,v);

  const buildItems=(seg,mp)=>{
    const hasSF=(seg.useTotalSqft&&seg.totalSqft)||(seg.fieldSqft||seg.borderSqft);
    const calc=hasSF?calcPaver(seg):null;
    if(!calc)return[];
    const dt=Math.ceil(calc.dirtOut.loose/4);const gl=Math.ceil(calc.gravTons/5);
    const ep=Math.round(applyMarkup((calc.laborCost*(calc.actHrExcav+calc.actHrGrav)/calc.totCrewHrs)+calc.gravCost+calc.chipCost+calc.fabricCost,mp));
    const ip=Math.round(applyMarkup((calc.laborCost*(calc.actHrLay+calc.actHrCut+calc.actHrEdge+calc.actHrPoly)/calc.totCrewHrs)+calc.paverCost+calc.polyCost+calc.edgeCost,mp));
    const dp=Math.round(applyMarkup(dt*(parseFloat(seg.tc)||200)+gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0),mp));
    const totSF=(parseInt(seg.totalSqft)||0)||(parseInt(seg.fieldSqft||0)+parseInt(seg.borderSqft||0));
    const lbl=seg._label+(totSF?" — "+totSF+" SF":"");
    const loc=seg._label||"project area";
    const baseN=(seg.digDepthIn||9);const gravN=(seg.gravDepthIn||6);
    const fieldN=calc.fieldSF;const borderN=calc.borderSF;
    const paverMat=seg.blockSpec||(seg.paverTier==="premium"?"Premium pavers":"Standard pavers");
    const borderMat=seg.borderType!=="none"?(seg.borderSpec||"Border pavers"):"";
    const excavDesc=["Location: "+loc,"Dimensions: ~"+totSF+" SF total","","Includes:","- Excavate existing soil to a depth of "+baseN+'"',
      "- Remove and haul off approximately "+fmtD(calc.netDigCY,1)+" CY of material ("+dt+" truckloads)",
      "- Compact subsoil using plate compactor",
      "- Install heavy-duty woven geotextile fabric",
      "- Install "+gravN+'" compacted base of CR-6, compacting in 2\" lifts',
      "- Screed 1\" chip stone bedding layer","- Final grade and preparation for paver installation"].join("\n");
    const paverDesc=["Location: "+loc,"","Materials:",paverMat+" ("+fieldN+" SF field)",
      borderMat?(borderMat+" ("+borderN+" SF border)"):"",
      "Polymeric sand","Concrete edge restraint","",
      "- Lay field pavers in manufacturer recommended pattern",
      borderMat?"- Install "+borderMat.toLowerCase()+" border pavers":"",
      "- Make all field cuts as needed to fit approved layout",
      "- Lock pavers in place using concrete edge restraint",
      "- Seal paver joints using polymeric sand","- Final compaction and cleanup"].filter(Boolean).join("\n");
    const items=[
      {name:"Excavation and Base Preparation — "+lbl,price:ep,description:excavDesc,materials:[]},
      {name:"Paver Installation — "+lbl,price:ip,description:paverDesc,materials:[]},
      {name:"Delivery and Disposal",price:dp,description:"Soil: "+fmtD(calc.dirtOut.loose,1)+" CY ("+dt+" trucks)\nGravel: "+fmtD(calc.gravTons,1)+" tons ("+gl+" loads)",materials:[],isDelivery:true},
    ];
    if(seg.hasExcavator){const n=seg.excavDays?parseInt(seg.excavDays):(Math.ceil(calc.actHrExcav/HOURS_PER_DAY)||1);items.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(n*350,mp)),description:"Kubota U27 excavator — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});}
    if(seg.hasMiniSkid){const n=seg.skidDays?parseInt(seg.skidDays):(Math.ceil(calc.jobDays)||1);items.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(n*300,mp)),description:"Bobcat MT100 skid steer — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});}
    return items;
  };

  const addItems=()=>{
    if(splitMode){
      // Each segment becomes its own set of line items
      const allItems=[];
      segs.forEach(seg=>{allItems.push(...buildItems(seg,markupPct));});
      onAdd(allItems);
    } else {
      // Combine all segments into 2 line items: excav+install combined, delivery combined
      const calcs=segs.map(seg=>{
        const hasSF=(seg.useTotalSqft&&seg.totalSqft)||(seg.fieldSqft||seg.borderSqft);
        return hasSF?calcPaver(seg):null;
      }).filter(Boolean);
      if(!calcs.length)return;
      const totalSF=calcs.reduce((a,c)=>a+c.totSF,0);
      const totalRaw=calcs.reduce((a,c)=>a+c.rawCost,0);
      const totalDeliv=segs.reduce((a,seg,i)=>{
        const c=calcs[i];if(!c)return a;
        const dt=Math.ceil(c.dirtOut.loose/4);
        const gl=Math.ceil(c.gravTons/5);
        return a+dt*(parseFloat(seg.tc)||200)+gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0);
      },0);
      const segLabels=segs.map(s=>s._label).join(", ");
      const items=[
        {name:"Paver Installation — "+segLabels,price:Math.round(applyMarkup(totalRaw,markupPct)),description:[
          "Paver Installation — "+segLabels,
          "",
          "Areas:"+segs.map((s,i)=>{const c=calcs[i];return"\n  "+s._label+": "+c.totSF+" SF";}).join(""),
          "","Includes:","- Excavation and base preparation","- CR-6 compacted gravel base","- Chip stone bedding layer","- Paver field and border installation","- Polymeric sand","- Concrete edge restraint","- Cleanup",
        ].join("\n"),materials:[]},
        {name:"Delivery and Disposal",price:Math.round(applyMarkup(totalDeliv,markupPct)),description:"Combined delivery for all paver areas",materials:[],isDelivery:true},
      ];
      // Equipment — combine days across segments
      const hasExcav=segs.some(s=>s.hasExcavator);
      const hasSkid=segs.some(s=>s.hasMiniSkid);
      // Use overridden days if set, otherwise auto-calc from job days
      const excavDaysTotal=segs.reduce((a,seg,i)=>{
        if(!seg.hasExcavator)return a;
        const c=calcs[i];
        return a+(seg.excavDays?parseInt(seg.excavDays):(Math.ceil(c?c.actHrExcav/HOURS_PER_DAY:0)||1));
      },0);
      const skidDaysTotal=segs.reduce((a,seg,i)=>{
        if(!seg.hasMiniSkid)return a;
        const c=calcs[i];
        return a+(seg.skidDays?parseInt(seg.skidDays):(Math.ceil(c?c.jobDays:0)||1));
      },0);
      if(hasExcav)items.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(excavDaysTotal*350,markupPct)),description:"Kubota U27 excavator — "+excavDaysTotal+" day"+(excavDaysTotal!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});
      if(hasSkid)items.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(skidDaysTotal*300,markupPct)),description:"Bobcat MT100 skid steer — "+skidDaysTotal+" day"+(skidDaysTotal!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});
      onAdd(items);
    }
  };

  const totalRaw=segs.reduce((a,seg)=>{
    const hasSF=(seg.useTotalSqft&&seg.totalSqft)||(seg.fieldSqft||seg.borderSqft);
    const c=hasSF?calcPaver(seg):null;
    return a+(c?c.rawCost:0);
  },0);
  const hasAny=totalRaw>0;

  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    {segs.map((seg,idx)=>{
      const hasSF=(seg.useTotalSqft&&seg.totalSqft)||(seg.fieldSqft||seg.borderSqft);
      const calc=hasSF?calcPaver(seg):null;
      const s=(k,v)=>set(seg._id,k,v);
      const summary=calc?calc.totSF+" SF — "+fmt(Math.round(applyMarkup(calc.rawCost,markupPct))):"";
      return<div key={seg._id} style={{marginBottom:4}}>
        <SegHeader seg={seg} onToggle={()=>toggle(seg._id)} onRemove={()=>remove(seg._id)} onLabelChange={v=>setLabel(seg._id,v)} summary={summary} price={calc?Math.round(applyMarkup(calc.rawCost,markupPct)):null} canRemove={segs.length>1}/>
        {seg._open&&<div style={{border:"1px solid "+C.accent,borderTop:"none",borderRadius:"0 0 7px 7px",overflow:"hidden"}}>
          <Sec title="Area and Depths" icon="🧱">
            <Inp label="Segment Label" value={seg._label} onChange={v=>setLabel(seg._id,v)} placeholder="e.g. Rear patio"/>
            <Toggle label="Enter total SF (auto-split border %)" checked={!!seg.useTotalSqft} onChange={v=>s("useTotalSqft",v)}/>
            {seg.useTotalSqft?<Row2><Inp label="Total SF" value={seg.totalSqft} onChange={v=>s("totalSqft",v)} type="number" suffix="SF" mono/><Inp label="Border %" value={seg.borderPct} onChange={v=>s("borderPct",v)} type="number" suffix="%" mono/></Row2>:<Row2><Inp label="Field SF" value={seg.fieldSqft} onChange={v=>s("fieldSqft",v)} type="number" suffix="SF" mono/><Inp label="Border SF" value={seg.borderSqft} onChange={v=>s("borderSqft",v)} type="number" suffix="SF" mono/></Row2>}
            <Row2><Inp label="Dig Depth" value={seg.digDepthIn} onChange={v=>s("digDepthIn",v)} type="number" suffix="in" mono/><Inp label="Gravel Depth" value={seg.gravDepthIn} onChange={v=>s("gravDepthIn",v)} type="number" suffix="in" mono/></Row2>
            <Inp label="Edge Restraint LF" value={seg.edgeLf} onChange={v=>s("edgeLf",v)} type="number" suffix="LF" mono placeholder={calc?String(calc.edgeLfNum):"auto"}/>
            <Inp label="Material Delivery ($)" value={seg.matDelivCost} onChange={v=>s("matDelivCost",v)} type="number" suffix="$" mono placeholder="paver delivery"/>
          </Sec>
          <Sec title="Equipment" icon="🟡">
            <ET d={seg} set={s}/>
            {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Excav mult: <span style={{color:C.accent,fontWeight:700}}>{seg.hasExcavator?"1.0x full setup":seg.hasMiniSkid?"1.8x skid only":"7.0x hand"}</span></div>}
          </Sec>
          <Sec title="Materials" icon="📦">
            <div><Label>Paver Tier</Label><Seg options={PAVER_TIERS} value={seg.paverTier} onChange={v=>s("paverTier",v)} wrap/></div>
            <div><Label>Border</Label><Seg options={BORDER_TYPE} value={seg.borderType} onChange={v=>s("borderType",v)} wrap/></div>
            <div><Label>Cut Complexity</Label><Seg options={CUT_MULTS} value={seg.cutComplexity} onChange={v=>s("cutComplexity",v)} wrap/></div>
            <div><Label>Poly Sand</Label><Seg options={POLY_SAND_OPTIONS} value={seg.polySandOption} onChange={v=>s("polySandOption",v)} wrap/></div>
            <Inp label="Block Spec" value={seg.blockSpec} onChange={v=>s("blockSpec",v)} placeholder="e.g. Nicolock Westport Charcoal"/>
            {seg.borderType!=="none"&&<Inp label="Border Spec" value={seg.borderSpec} onChange={v=>s("borderSpec",v)} placeholder="e.g. Soldier course Chesapeake"/>}
          </Sec>
          <Sec title="Material Overages" icon="📊">
            <div style={{background:C.faint,borderRadius:6,padding:"8px 10px",fontSize:11,color:C.muted,marginBottom:6}}>Default 10% on all materials. Adjust per item below.</div>
            {calc&&<div style={{display:"flex",flexDirection:"column",gap:6}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                <div><Label>Field Pavers ({fmtD(calc.fieldSF*(1+(seg.ovgPaver||10)/100),0)} SF order)</Label><Inp value={seg.ovgPaver??10} onChange={v=>s("ovgPaver",v)} type="number" suffix="%" mono small/></div>
                <div><Label>Border Pavers ({fmtD(calc.borderSF*(1+(seg.ovgBorder||10)/100),0)} SF order)</Label><Inp value={seg.ovgBorder??10} onChange={v=>s("ovgBorder",v)} type="number" suffix="%" mono small/></div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                <div><Label>Gravel Base ({fmtD(calc.gravTons*(1+(seg.ovgGravel||10)/100),1)} tons order)</Label><Inp value={seg.ovgGravel??10} onChange={v=>s("ovgGravel",v)} type="number" suffix="%" mono small/></div>
                <div><Label>Fabric ({fmtD(calc.fabricRolls*(1+(seg.ovgFabric||10)/100),2)} rolls order)</Label><Inp value={seg.ovgFabric??10} onChange={v=>s("ovgFabric",v)} type="number" suffix="%" mono small/></div>
              </div>
            </div>}
          </Sec>
          {calc&&<Sec title="Labor Breakdown" icon="⏱️">
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <div style={{color:C.warn,fontSize:9,textTransform:"uppercase",fontWeight:600,marginBottom:4}}>Base Prep</div>
              <PhaseRow label={"Excavation · "+fmtD(calc.netDigCY,1)+" CY"} est={calc.estHrExcav} act={calc.actHrExcav} onOverride={v=>s("hrExcav",v)} color={C.warn}/>
              <PhaseRow label={"Base gravel · "+fmtD(calc.gravTons,1)+" tons"} est={calc.estHrGrav} act={calc.actHrGrav} onOverride={v=>s("hrGrav",v)} color={C.warn}/>
              <div style={{color:C.accent,fontSize:9,textTransform:"uppercase",fontWeight:600,margin:"6px 0 4px"}}>Lay Phase</div>
              <PhaseRow label="Paver laying" est={calc.estHrLay} act={calc.actHrLay} onOverride={v=>s("hrLay",v)}/>
              <PhaseRow label={"Cutting · "+((CUT_MULTS.find(c=>c.id===seg.cutComplexity)||{}).label||"")} est={calc.estHrCut} act={calc.actHrCut} onOverride={v=>s("hrCut",v)}/>
              <PhaseRow label={"Edge · "+calc.edgeLfNum+" LF"} est={calc.estHrEdge} act={calc.actHrEdge} onOverride={v=>s("hrEdge",v)}/>
              <PhaseRow label={"Poly sand · "+calc.polyBags+" bags"} est={calc.estHrPoly} act={calc.actHrPoly} onOverride={v=>s("hrPoly",v)}/>
              <div style={{display:"flex",justifyContent:"space-between",paddingTop:6,marginTop:4,borderTop:"1px solid "+C.border}}><span style={{fontWeight:700,fontSize:12,color:C.text}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900}}>{fmtD(calc.totCrewHrs,1)}h = {calc.jobDays}d</span></div>
            </div>
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <SL label={"Pavers ("+calc.fieldSF+" field + "+calc.borderSF+" border SF)"} value={fmt(calc.paverCost)}/>
              <SL label={"Gravel base ("+fmtD(calc.gravTons,1)+" tons)"} value={fmt(calc.gravCost)}/>
              <SL label="Chip stone" value={fmt(calc.chipCost)}/>
              <SL label={"Fabric ("+fmtD(calc.fabricRolls,2)+" rolls)"} value={fmt(calc.fabricCost)}/>
              <SL label={"Poly sand ("+calc.polyBags+" bags)"} value={fmt(calc.polyCost)}/>
              <SL label={"Edge restraint ("+calc.edgeLfNum+" LF)"} value={fmt(calc.edgeCost)}/>
              <SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/>
              <SL label="Raw total" value={fmt(calc.rawCost)} bold/>
            </div>
            <DB cyOut={calc.dirtOut.loose} tonsIn={calc.gravTons} tc={seg.tc} dc={seg.dc} onTC={v=>s("tc",v)} onDC={v=>s("dc",v)}/>
            <Row2>
              {seg.hasExcavator&&<Inp label="Excavator days" value={seg.excavDays} onChange={v=>s("excavDays",v)} type="number" suffix="d" mono placeholder={String(Math.ceil(calc.actHrExcav/HOURS_PER_DAY)||1)}/>}
              {seg.hasMiniSkid&&<Inp label="Skid days" value={seg.skidDays} onChange={v=>s("skidDays",v)} type="number" suffix="d" mono placeholder={String(Math.ceil(calc.jobDays)||1)}/>}
            </Row2>
            <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={seg.crewSize} onChange={v=>s("crewSize",v)}/></div>
          </Sec>}
        </div>}
      </div>;
    })}
    <button onClick={add} style={{margin:"8px 14px",padding:"8px 0",borderRadius:7,border:"1px dashed "+C.accent,background:C.accent+"11",color:C.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Add Segment</button>
    {hasAny&&<Sec title="Quote Options" icon="💰" accent>
      <MU markupPct={markupPct} rawCost={totalRaw} onChange={setMarkupPct}/>
      <div style={{display:"flex",gap:4}}>
        <button onClick={()=>setSplitMode(false)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.border:C.accent),background:splitMode?"transparent":C.accent+"22",color:splitMode?C.muted:C.accent,fontSize:11,fontWeight:splitMode?400:700,cursor:"pointer"}}>One Combined Line Item</button>
        <button onClick={()=>setSplitMode(true)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.accent:C.border),background:splitMode?C.accent+"22":"transparent",color:splitMode?C.accent:C.muted,fontSize:11,fontWeight:splitMode?700:400,cursor:"pointer"}}>Split by Segment</button>
      </div>
      <AddBtn onClick={addItems} label={"+ Add to Quote"+(segs.length>1?" ("+segs.length+" segments)":"")}/>
    </Sec>}
  </div>;
}

// ─── WALL BUILDER ────────────────────────────────────────────────────────────
const WALL_SEG_DEFAULT={straightLf:"",curvedLf:"",numCourses:3,blockHeightIn:6,buriedCourses:1,baseDepthIn:8,wallType:"retaining",capType:"fullnose",includeCap:true,includeGeogrid:false,hasExcavator:true,hasMiniSkid:true,crewSize:3,blockSpec:"",hrFirst:null,hrStack:null,hrCap:null,hrTrench:null,hrGrav:null,tc:200,dc:100,matDelivCost:"",excavDays:"",skidDays:"",ovgBlock:10,ovgCap:10,ovgGravel:10};
function WallBuilder({onAdd}){
  const{segs,add,remove,update,toggle,setLabel}=useSegments(WALL_SEG_DEFAULT);
  const[markupPct,setMarkupPct]=useState(DM);
  const[splitMode,setSplitMode]=useState(false);
  const set=(id,k,v)=>update(id,k,v);

  const addItems=()=>{
    const validCalcs=segs.map(seg=>({seg,calc:(seg.straightLf||seg.curvedLf)?calcWall(seg):null})).filter(x=>x.calc);
    if(!validCalcs.length)return;
    if(splitMode){
      const allItems=[];
      validCalcs.forEach(({seg,calc})=>{
        const dt=Math.ceil(calc.dirtOut.loose/4);const gl=Math.ceil(calc.gravTons/5);
        const dp=Math.round(applyMarkup(dt*(parseFloat(seg.tc)||200)+gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0),markupPct));
        const wallLoc2=seg._label||"project area";const vc2=Math.max(0,(parseInt(seg.numCourses)||3)-(parseInt(seg.buriedCourses)||1));const blkH2=parseInt(seg.blockHeightIn)||6;const wFSF=fmtD(calc.totalLF*vc2*(blkH2/12),0);const wType=seg.wallType==="sitting"?"Sitting Wall":"Retaining Wall";const wallDesc2=["Location: "+wallLoc2,"Dimensions: ~"+calc.totalLF+" LF total","Wall: "+seg.numCourses+" courses ("+( parseInt(seg.buriedCourses)||1)+" buried, "+vc2+" visible) — ~"+(vc2*blkH2/12).toFixed(1)+"ft exposed","Face area: ~"+wFSF+" SF wall block","","Materials:",seg.blockSpec||"Wall block",seg.includeCap?"Cap block":"","Crushed stone base","Drainage fabric",seg.includeGeogrid?"Geogrid reinforcement":"","","- Excavate "+fmtD(calc.digDepthIn,0)+'\" deep trench (2.5ft wide)',"- Install compacted gravel base","- Set first course"+(parseInt(seg.buriedCourses)>1?" ("+( parseInt(seg.buriedCourses)||1)+" courses)":"")+" level and true, buried below grade","- Stack "+vc2+" visible course"+(vc2!==1?"s":"")+" of wall block",seg.includeGeogrid?"- Install geogrid reinforcement":"","- Install drainage fabric behind wall",seg.includeCap?"- Install cap block with construction adhesive":"","- Backfill and compact","- Final cleanup"].filter(Boolean).join("\n");allItems.push({name:wType+" — "+seg._label,price:Math.round(applyMarkup(calc.rawCost,markupPct)),description:wallDesc2,materials:[]});
        allItems.push({name:"Delivery and Disposal",price:dp,description:"Soil: "+fmtD(calc.dirtOut.loose,1)+" CY\nGravel: "+fmtD(calc.gravTons,1)+" tons",materials:[],isDelivery:true});
        if(seg.hasExcavator){const n=seg.excavDays?parseInt(seg.excavDays):Math.ceil(calc.jobDays)||1;allItems.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(n*350,markupPct)),description:"Kubota U27 excavator — "+n+" days",materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});}
        if(seg.hasMiniSkid){const n=seg.skidDays?parseInt(seg.skidDays):Math.ceil(calc.jobDays)||1;allItems.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(n*300,markupPct)),description:"Bobcat MT100 skid steer — "+n+" days",materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});}
      });
      onAdd(allItems);
    } else {
      const totalRaw=validCalcs.reduce((a,{calc})=>a+calc.rawCost,0);
      const totalDeliv=validCalcs.reduce((a,{seg,calc})=>{const dt=Math.ceil(calc.dirtOut.loose/4);const gl=Math.ceil(calc.gravTons/5);return a+dt*(parseFloat(seg.tc)||200)+gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0);},0);
      const wallExcavDays=validCalcs.reduce((a,{seg,calc})=>{if(!seg.hasExcavator)return a;return a+(seg.excavDays?parseInt(seg.excavDays):(Math.ceil(calc.jobDays)||1));},0);
      const wallSkidDays=validCalcs.reduce((a,{seg,calc})=>{if(!seg.hasMiniSkid)return a;return a+(seg.skidDays?parseInt(seg.skidDays):(Math.ceil(calc.jobDays)||1));},0);
      const desc=validCalcs.map(({seg,calc})=>{const vc=Math.max(0,(parseInt(seg.numCourses)||3)-(parseInt(seg.buriedCourses)||1));const fSF=fmtD(calc.totalLF*vc*(parseInt(seg.blockHeightIn)||6)/12,0);return seg._label+": "+calc.totalLF+" LF, "+seg.numCourses+" courses (~"+fSF+" SF face)";}).join("\n");
      const items=[
        {name:"Wall Installation",price:Math.round(applyMarkup(totalRaw,markupPct)),description:["Wall Installation","","Sections:",desc,"","Includes:","- Trench excavation and compacted gravel base","- Wall block installation","- Cap block with adhesive","- Drainage fabric","- Backfill and cleanup"].join("\n"),materials:[]},
        {name:"Delivery and Disposal",price:Math.round(applyMarkup(totalDeliv,markupPct)),description:"Combined wall delivery",materials:[],isDelivery:true},
      ];
      if(segs.some(s=>s.hasExcavator))items.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(wallExcavDays*350,markupPct)),description:"Kubota U27 excavator — "+wallExcavDays+" day"+(wallExcavDays!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});
      if(segs.some(s=>s.hasMiniSkid))items.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(wallSkidDays*300,markupPct)),description:"Bobcat MT100 skid steer — "+wallSkidDays+" day"+(wallSkidDays!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});
      onAdd(items);
    }
  };

  const totalRaw=segs.reduce((a,seg)=>{const c=(seg.straightLf||seg.curvedLf)?calcWall(seg):null;return a+(c?c.rawCost:0);},0);

  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    {segs.map((seg,idx)=>{
      const calc=(seg.straightLf||seg.curvedLf)?calcWall(seg):null;
      const s=(k,v)=>set(seg._id,k,v);
      const summary=calc?calc.totalLF+" LF, "+seg.numCourses+" courses — "+fmt(Math.round(applyMarkup(calc.rawCost,markupPct))):"";
      return<div key={seg._id} style={{marginBottom:4}}>
        <SegHeader seg={seg} onToggle={()=>toggle(seg._id)} onRemove={()=>remove(seg._id)} onLabelChange={v=>setLabel(seg._id,v)} summary={summary} price={calc?Math.round(applyMarkup(calc.rawCost,markupPct)):null} canRemove={segs.length>1}/>
        {seg._open&&<div style={{border:"1px solid "+C.accent,borderTop:"none",borderRadius:"0 0 7px 7px",overflow:"hidden"}}>
          <Sec title="Wall Details" icon="🪨">
            <Inp label="Segment Label" value={seg._label} onChange={v=>setLabel(seg._id,v)} placeholder="e.g. Rear retaining wall"/>
            <div><Label>Wall Type</Label><Seg options={[{id:"retaining",label:"Retaining",sub:"One side visible"},{id:"sitting",label:"Sitting Wall",sub:"Both sides visible"}]} value={seg.wallType} onChange={v=>s("wallType",v)} wrap/></div>
            <Row2><Inp label="Straight LF" value={seg.straightLf} onChange={v=>s("straightLf",v)} type="number" suffix="LF" mono/><Inp label="Curved LF" value={seg.curvedLf} onChange={v=>s("curvedLf",v)} type="number" suffix="LF" mono/></Row2>
            <Row3><Inp label="Courses" value={seg.numCourses} onChange={v=>s("numCourses",v)} type="number" mono/><Inp label="Block Ht (in)" value={seg.blockHeightIn} onChange={v=>s("blockHeightIn",v)} type="number" mono/><Inp label="Buried" value={seg.buriedCourses} onChange={v=>s("buriedCourses",v)} type="number" mono/></Row3>
            <Inp label="Base Depth (in)" value={seg.baseDepthIn} onChange={v=>s("baseDepthIn",v)} type="number" suffix="in" mono/>
            {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Trench: {fmtD(calc.digDepthIn,0)}in deep × 2.5ft | {fmtD(calc.netDigCY,1)} CY out | {fmtD(calc.gravTons,1)} tons in</div>}
            <div><Label>Cap Type</Label><Seg options={[{id:"fullnose",label:'Fullnose 6"',sub:"0.5 min/LF str"},{id:"standard",label:'Standard 15"',sub:"0.67 min/LF str"}]} value={seg.capType} onChange={v=>s("capType",v)} wrap/></div>
            <Toggle label="Include caps" checked={!!seg.includeCap} onChange={v=>s("includeCap",v)}/>
            <Toggle label="Include geogrid" checked={!!seg.includeGeogrid} onChange={v=>s("includeGeogrid",v)}/>
            <Inp label="Block Spec" value={seg.blockSpec} onChange={v=>s("blockSpec",v)} placeholder="e.g. Cambridge Ledgestone Charcoal"/>
            <Inp label="Material Delivery ($)" value={seg.matDelivCost} onChange={v=>s("matDelivCost",v)} type="number" suffix="$" mono placeholder="block, cap delivery"/>
          </Sec>
          <Sec title="Material Overages" icon="📊">
            <div style={{background:C.faint,borderRadius:6,padding:"8px 10px",fontSize:11,color:C.muted,marginBottom:6}}>Default 10%. Adjust per material below.</div>
            {calc&&<div style={{display:"flex",flexDirection:"column",gap:6}}>
              <div><Label>{"Wall Block — face area: "+fmtD(calc.wallFaceSF,0)+" SF | order: "+fmtD(calc.wallFaceSF*(1+(seg.ovgBlock||10)/100),0)+" SF"}</Label><Inp value={seg.ovgBlock??10} onChange={v=>s("ovgBlock",v)} type="number" suffix="%" mono small/></div>
              {seg.includeCap&&<div><Label>{"Cap — LF: "+calc.totalLF+" | order: "+fmtD(calc.totalLF*(1+(seg.ovgCap||10)/100),0)+" LF"}</Label><Inp value={seg.ovgCap??10} onChange={v=>s("ovgCap",v)} type="number" suffix="%" mono small/></div>}
              <div><Label>{"Gravel Base — "+fmtD(calc.gravTons,1)+" tons | order: "+fmtD(calc.gravTons*(1+(seg.ovgGravel||10)/100),1)+" tons"}</Label><Inp value={seg.ovgGravel??10} onChange={v=>s("ovgGravel",v)} type="number" suffix="%" mono small/></div>
            </div>}
          </Sec>
          <Sec title="Equipment" icon="🟡">
            <ET d={seg} set={s}/>
            {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Trench labor: <span style={{color:C.accent,fontWeight:700}}>{seg.hasExcavator?"1.0x full setup":seg.hasMiniSkid?"2.78x skid only":"4.17x hand"}</span></div>}
          </Sec>
          {calc&&<Sec title="Labor and Materials" icon="⏱️">
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <PhaseRow label={"Trench dig · "+fmtD(calc.netDigCY,1)+" CY"} est={calc.estHrTrench} act={calc.actHrTrench} onOverride={v=>s("hrTrench",v)} color={C.warn}/>
              <PhaseRow label={"Gravel base · "+fmtD(calc.gravTons,1)+" tons"} est={calc.estHrGravWall} act={calc.actHrGravW} onOverride={v=>s("hrGrav",v)} color={C.warn}/>
              <PhaseRow label={"First course · "+calc.totalLF+" LF"} est={calc.estHrFirst} act={calc.actHrFirst} onOverride={v=>s("hrFirst",v)}/>
              {calc.actHrStack>0&&<PhaseRow label={"Stacking · "+Math.max(0,seg.numCourses-1)+" courses"} est={calc.estHrStack} act={calc.actHrStack} onOverride={v=>s("hrStack",v)}/>}
              {seg.includeCap&&<PhaseRow label={"Caps · "+calc.totalLF+" LF"} est={calc.estHrCap} act={calc.actHrCap} onOverride={v=>s("hrCap",v)}/>}
              <div style={{display:"flex",justifyContent:"space-between",paddingTop:6,marginTop:4,borderTop:"1px solid "+C.border}}><span style={{fontWeight:700,color:C.text}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900}}>{fmtD(calc.totCrewHrs,1)}h = {calc.jobDays}d</span></div>
            </div>
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <SL label={"Block ("+calc.wallFaceSF.toFixed(0)+" SF × $17.50 + 15%)"} value={fmt(calc.blockCost)}/>
              {seg.includeCap&&<SL label={"Cap ("+calc.totalLF+" LF × $7.50 + 15%)"} value={fmt(calc.capCost)}/>}
              <SL label={"Adhesive ("+calc.adhesiveTubes+" tubes)"} value={fmt(calc.adhesiveCost)}/>
              <SL label={"Fabric ("+calc.totalLF+" LF × $0.95)"} value={fmt(calc.fabricCost)}/>
              {seg.includeGeogrid&&<SL label="Geogrid" value={fmt(calc.geogridCost)}/>}
              <SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/>
              <SL label="Raw total" value={fmt(calc.rawCost)} bold/>
            </div>
            <DB cyOut={calc.dirtOut.loose} tonsIn={calc.gravTons} tc={seg.tc} dc={seg.dc} onTC={v=>s("tc",v)} onDC={v=>s("dc",v)}/>
            <Row2>
              {seg.hasExcavator&&<Inp label="Excavator days" value={seg.excavDays} onChange={v=>s("excavDays",v)} type="number" suffix="d" mono placeholder={String(Math.ceil(calc.jobDays)||1)}/>}
              {seg.hasMiniSkid&&<Inp label="Skid days" value={seg.skidDays} onChange={v=>s("skidDays",v)} type="number" suffix="d" mono placeholder={String(Math.ceil(calc.jobDays)||1)}/>}
            </Row2>
            <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={seg.crewSize} onChange={v=>s("crewSize",v)}/></div>
          </Sec>}
        </div>}
      </div>;
    })}
    <button onClick={add} style={{margin:"8px 14px",padding:"8px 0",borderRadius:7,border:"1px dashed "+C.accent,background:C.accent+"11",color:C.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Add Segment</button>
    {totalRaw>0&&<Sec title="Quote Options" icon="💰" accent>
      <MU markupPct={markupPct} rawCost={totalRaw} onChange={setMarkupPct}/>
      <div style={{display:"flex",gap:4}}>
        <button onClick={()=>setSplitMode(false)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.border:C.accent),background:splitMode?"transparent":C.accent+"22",color:splitMode?C.muted:C.accent,fontSize:11,fontWeight:splitMode?400:700,cursor:"pointer"}}>One Line Item</button>
        <button onClick={()=>setSplitMode(true)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.accent:C.border),background:splitMode?C.accent+"22":"transparent",color:splitMode?C.accent:C.muted,fontSize:11,fontWeight:splitMode?700:400,cursor:"pointer"}}>Split by Segment</button>
      </div>
      <AddBtn onClick={addItems} label={"+ Add to Quote"+(segs.length>1?" ("+segs.length+" segments)":"")}/>
    </Sec>}
  </div>;
}

const STEPS_SEG_DEFAULT={stepType:"standard",numRisers:3,baseWidthFt:5,hasLanding:false,landingWidthFt:"",landingDepthFt:"",isRadius:false,treadType:"wall_cap",crewSize:3,blockSpec:"",hrBlock:null,hrCap:null,dc:100,matDelivCost:""};
function StepsBuilder({onAdd}){
  const{segs,add,remove,update,toggle,setLabel}=useSegments(STEPS_SEG_DEFAULT);
  const[markupPct,setMarkupPct]=useState(DM);
  const[splitMode,setSplitMode]=useState(false);
  const set=(id,k,v)=>update(id,k,v);
  const getCalc=(seg)=>(seg.numRisers&&seg.baseWidthFt)?calcSteps(seg):null;
  const totalRaw=segs.reduce((a,seg)=>{const c=getCalc(seg);return a+(c?c.rawCost:0);},0);
  const addItems=()=>{
    const pairs=segs.map(seg=>({seg,calc:getCalc(seg)})).filter(x=>x.calc);
    if(!pairs.length)return;
    const allItems=[];
    if(splitMode){
      pairs.forEach(({seg,calc})=>{
        const gl=Math.ceil(calc.gravelTons/5);
        const tl=(TREAD_TYPES.find(t=>t.id===seg.treadType)||{label:"Tread"}).label;
        const blkH_s=6;
        const stepH=seg.numRisers*blkH_s;
        const desc=[
          "Step Installation — "+seg._label,
          "Risers: "+seg.numRisers+" @ "+blkH_s+"\" each = "+stepH+"\" total rise",
          "Width: "+seg.baseWidthFt+"ft",
          seg.hasLanding?"Landing: "+seg.landingWidthFt+"ft × "+seg.landingDepthFt+"ft":"",
          "","Materials:",
          seg.blockSpec||"Wall block",
          tl+" treads",
          "Compacted gravel base",
          "Adhesive",
          "","Includes:",
          "- Excavate and set gravel base for each step",
          "- Build block riser courses to height",
          "- Cut and set "+tl+" tread on each riser",
          seg.isRadius?"- Radius cuts on block and tread":"",
          seg.hasLanding?"- Install landing at top: "+seg.landingWidthFt+"ft × "+seg.landingDepthFt+"ft":"",
          "- Secure with construction adhesive",
          "- Final cleanup",
        ].filter(Boolean).join("\n");
        allItems.push({name:"Steps — "+seg._label,price:Math.round(applyMarkup(calc.rawCost,markupPct)),description:desc.join("\n"),materials:[]});
        allItems.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0),markupPct)),description:"Gravel: "+fmtD(calc.gravelTons,1)+" tons ("+gl+" loads)",materials:[],isDelivery:true});
      });
    } else {
      const totalRawAll=pairs.reduce((a,{calc})=>a+calc.rawCost,0);
      const totalDeliv=pairs.reduce((a,{seg,calc})=>a+Math.ceil(calc.gravelTons/5)*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0),0);
      const desc=pairs.map(({seg,calc})=>seg._label+": "+seg.numRisers+" risers, "+seg.baseWidthFt+"ft wide").join("\n");
      allItems.push({name:"Steps Installation",price:Math.round(applyMarkup(totalRawAll,markupPct)),description:desc,materials:[]});
      allItems.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(totalDeliv,markupPct)),description:"Combined gravel delivery",materials:[],isDelivery:true});
    }
    onAdd(allItems);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    {segs.map(seg=>{
      const calc=getCalc(seg);
      const s=(k,v)=>set(seg._id,k,v);
      const summary=calc?seg.numRisers+" risers, "+seg.baseWidthFt+"ft — "+fmt(Math.round(applyMarkup(calc.rawCost,markupPct))):"";
      return<div key={seg._id} style={{marginBottom:4}}>
        <SegHeader seg={seg} onToggle={()=>toggle(seg._id)} onRemove={()=>remove(seg._id)} onLabelChange={v=>setLabel(seg._id,v)} summary={summary} price={calc?Math.round(applyMarkup(calc.rawCost,markupPct)):null} canRemove={segs.length>1}/>
        {seg._open&&<div style={{border:"1px solid "+C.accent,borderTop:"none",borderRadius:"0 0 7px 7px",overflow:"hidden"}}>
          <Sec title="Step Details" icon="🪜">
            <Inp label="Label" value={seg._label} onChange={v=>setLabel(seg._id,v)} placeholder="e.g. Front entry steps"/>
            <div><Label>Step Type</Label><Seg options={STEP_TYPES} value={seg.stepType} onChange={v=>s("stepType",v)} wrap/></div>
            <Row2><Inp label="Risers" value={seg.numRisers} onChange={v=>s("numRisers",v)} type="number" mono/><Inp label="Base Width (ft)" value={seg.baseWidthFt} onChange={v=>s("baseWidthFt",v)} type="number" suffix="ft" mono/></Row2>
            {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Height: {seg.numRisers*6}in | Run: {fmtD(calc.totalRun,1)}ft</div>}
            <Toggle label="Include landing" checked={!!seg.hasLanding} onChange={v=>s("hasLanding",v)}/>
            {seg.hasLanding&&<Row2><Inp label="Landing Width (ft)" value={seg.landingWidthFt} onChange={v=>s("landingWidthFt",v)} type="number" suffix="ft" mono/><Inp label="Landing Depth (ft)" value={seg.landingDepthFt} onChange={v=>s("landingDepthFt",v)} type="number" suffix="ft" mono/></Row2>}
            <div><Label>Tread Type</Label><Seg options={TREAD_TYPES} value={seg.treadType} onChange={v=>s("treadType",v)} wrap/></div>
            <Toggle label="Radius / curved" checked={!!seg.isRadius} onChange={v=>s("isRadius",v)}/>
            <Inp label="Block Spec" value={seg.blockSpec} onChange={v=>s("blockSpec",v)} placeholder="e.g. Cambridge Ledgestone"/>
            <Inp label="Material Delivery ($)" value={seg.matDelivCost} onChange={v=>s("matDelivCost",v)} type="number" suffix="$" mono placeholder="tread delivery"/>
          </Sec>
          {calc&&<Sec title="Labor and Materials" icon="⏱️">
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <PhaseRow label={"Block work · "+fmtD(calc.totalBuildLf,1)+" LF"} est={calc.estHrBlock} act={calc.actHrBlock} onOverride={v=>s("hrBlock",v)}/>
              <PhaseRow label="Cap cutting and setting" est={calc.estHrCap} act={calc.actHrCap} onOverride={v=>s("hrCap",v)}/>
              <SL label={"Paver cuts ("+(seg.isRadius?"radius":"standard")+")"} value={calc.paverCuts+"h"}/>
              <div style={{display:"flex",justifyContent:"space-between",paddingTop:6,marginTop:4,borderTop:"1px solid "+C.border}}><span style={{fontWeight:700,color:C.text}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900}}>{fmtD(calc.totCrewHrs,1)}h = {calc.jobDays}d</span></div>
            </div>
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <SL label="Block material" value={fmt(calc.blockCost)}/><SL label="Tread material" value={fmt(calc.treadCost)}/>{calc.landingPaverCost>0&&<SL label="Landing pavers" value={fmt(calc.landingPaverCost)}/>}<SL label="Adhesive" value={fmt(calc.adhesiveCost)}/><SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/><SL label="Raw total" value={fmt(calc.rawCost)} bold/>
            </div>
            {(seg.hasExcavator||seg.hasMiniSkid)&&<Row2>
              {seg.hasExcavator&&<Inp label="Kubota U27 days" value={seg.excavDays} onChange={v=>s("excavDays",v)} type="number" suffix="days" mono placeholder={calc?String(Math.ceil(calc.estHrs/HOURS_PER_DAY)||1):"auto"}/>}
              {seg.hasMiniSkid&&<Inp label="Bobcat MT100 days" value={seg.skidDays} onChange={v=>s("skidDays",v)} type="number" suffix="days" mono placeholder={calc?String(Math.ceil(calc.estHrs/HOURS_PER_DAY)||1):"auto"}/>}
            </Row2>}
            <div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:10,color:C.muted}}>Enter 0 to omit equipment. Decimals ok (e.g. 0.5 = half day).</div>
            <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={seg.crewSize} onChange={v=>s("crewSize",v)}/></div>
          </Sec>}
        </div>}
      </div>;
    })}
    <button onClick={add} style={{margin:"8px 14px",padding:"8px 0",borderRadius:7,border:"1px dashed "+C.accent,background:C.accent+"11",color:C.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Add Segment</button>
    {totalRaw>0&&<Sec title="Quote Options" icon="💰" accent>
      <MU markupPct={markupPct} rawCost={totalRaw} onChange={setMarkupPct}/>
      <div style={{display:"flex",gap:4}}><button onClick={()=>setSplitMode(false)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.border:C.accent),background:splitMode?"transparent":C.accent+"22",color:splitMode?C.muted:C.accent,fontSize:11,fontWeight:splitMode?400:700,cursor:"pointer"}}>One Line Item</button><button onClick={()=>setSplitMode(true)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.accent:C.border),background:splitMode?C.accent+"22":"transparent",color:splitMode?C.accent:C.muted,fontSize:11,fontWeight:splitMode?700:400,cursor:"pointer"}}>Split by Segment</button></div>
      <AddBtn onClick={addItems} label={"+ Add to Quote"+(segs.length>1?" ("+segs.length+" segments)":"")}/>
    </Sec>}
  </div>;
}

const DRAIN_SEG_DEFAULT={drainType:"french",lf:"",numPipes:1,numHookups:0,hasExcavator:true,hasMiniSkid:true,dischargeType:"popup",dischargeLf:"",dischargeQty:1,dischargeHrManual:null,crewSize:3,hrManual:null,tc:200,dc:100,matDelivCost:"",dischargeNotes:"",finishType:"none",topsoilCY:"",sodSF:"",seedBags:"",strawBales:"",excavDays:"",skidDays:"",ovgPipe:10,ovgFabric:10,ovgStone:10};
function DrainBuilder({onAdd}){
  const{segs,add,remove,update,toggle,setLabel}=useSegments(DRAIN_SEG_DEFAULT);
  const[markupPct,setMarkupPct]=useState(DM);
  const[splitMode,setSplitMode]=useState(false);
  const set=(id,k,v)=>update(id,k,v);
  const getCalc=(seg)=>seg.lf?calcDrainage(seg):null;
  const totalRaw=segs.reduce((a,seg)=>{const c=getCalc(seg);return a+(c?c.rawCost:0);},0);
  const addItems=()=>{
    const pairs=segs.map(seg=>({seg,calc:getCalc(seg)})).filter(x=>x.calc);
    if(!pairs.length)return;
    const allItems=[];
    const LBLS={french:"French Drain",downspout:"Downspout Extension",channel:"Channel Drain"};
    pairs.forEach(({seg,calc})=>{
      const dl=(DISCHARGE_OPTIONS.find(o=>o.id===seg.dischargeType)||{}).label||seg.dischargeType;
      const gl=calc.stoneTons>0?Math.ceil(calc.stoneTons/5):0;
      const lf2=parseFloat(seg.lf)||0;const trSF2=lf2*1.0;const rawCY2=trSF2*(seg.finishType==="topsoil_sod"?2.5:3.0)/12/27;
      const buyCY2=seg.topsoilCY?parseFloat(seg.topsoilCY):Math.max(0.5,Math.ceil(rawCY2*2)/2);
      const sodP2=seg.sodSF?Math.max(1,parseInt(seg.sodSF)):1;
      const seedB2=seg.seedBags?parseFloat(seg.seedBags):Math.max(0.25,Math.ceil((trSF2/2000)*4)/4);
      const strawB2=seg.strawBales?parseInt(seg.strawBales):Math.max(1,Math.ceil(trSF2/500));
      const finMat=seg.finishType==="none"?0:seg.finishType==="topsoil3"?buyCY2*35:seg.finishType==="topsoil_sod"?buyCY2*35+sodP2*159:buyCY2*35+seedB2*150+strawB2*14;
      const finLbr=seg.finishType==="none"?0:seg.finishType==="topsoil3"?buyCY2*82:seg.finishType==="topsoil_sod"?(buyCY2+lf2*0.01*3)*82:(buyCY2+lf2*0.00333*3)*82;
      const installRaw=calc.rawCost+finMat+finLbr;
      const dp=Math.round(applyMarkup(gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0),markupPct));
      const desc=[(LBLS[seg.drainType]||"Drainage")+" — "+seg.lf+" LF","Discharge: "+dl,...(seg.dischargeNotes?[seg.dischargeNotes]:[]),"","Includes:"];
      if(seg.drainType==="french"){
        const lf2p=parseFloat(seg.lf)*1.10;
        desc.push(
          "Dimensions: ~"+seg.lf+" LF ("+fmtD(calc.stoneTons,1)+" tons drainage stone)",
          "Materials:",
          (seg.numPipes>=2?"Dual":"Single")+' 4" perforated drain pipe ('+fmtD(lf2p,0)+" LF with overage)",
          "Nonwoven geotextile fabric ("+fmtD(lf2p,0)+" LF)",
          "Clean drainage stone — "+fmtD(calc.stoneTons,1)+" tons",
          "","Includes:",
          "- Excavate trench approximately 1ft wide × 1ft deep",
          "- Line trench with nonwoven fabric",
          "- Install "+(seg.numPipes>=2?"dual":"single")+' 4" perforated pipe on drainage stone bed',
          "- Backfill with "+fmtD(calc.stoneTons,1)+" tons clean #57 stone",
          "- Wrap fabric over top of stone",
          "- Install discharge: "+dl,
          seg.finishType!=="none"?"- Finish: "+{topsoil3:'3" topsoil cover',topsoil_sod:'Topsoil + sod restoration',topsoil_seed:'Topsoil + seed + straw restoration'}[seg.finishType]:"",
          "- Final cleanup"
        ).filter(Boolean);
      }
      if(seg.drainType==="downspout"){desc.push("Dimensions: "+seg.lf+" LF","","Includes:","- Install "+seg.lf+" LF solid PVC drain pipe","- "+seg.numHookups+" downspout hookup"+(seg.numHookups!==1?"s":""),"- Discharge: "+dl,"- Cleanup");}
      if(seg.drainType==="channel")desc.push("Dimensions: "+seg.lf+" LF","","Includes:","- Saw cut opening in pavers","- Set channel drain in concrete","- Connect to drain system","- Cleanup");
      allItems.push({name:(LBLS[seg.drainType]||"Drainage")+(splitMode?" — "+seg._label:""),price:Math.round(applyMarkup(installRaw,markupPct)),description:desc.join("\n"),materials:[]});
      if(gl>0||(parseFloat(seg.matDelivCost)||0)>0)allItems.push({name:"Delivery and Disposal",price:dp,description:"Stone: "+fmtD(calc.stoneTons,1)+" tons ("+gl+" loads)",materials:[],isDelivery:true});
      if(seg.hasExcavator&&(seg.excavDays||calc)){const n=seg.excavDays?parseFloat(seg.excavDays):(Math.ceil(calc.totCrewHrs/HOURS_PER_DAY)||1);if(n>0)allItems.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(n*350,markupPct)),description:"Kubota U27 excavator — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});}
      if(seg.hasMiniSkid&&(seg.skidDays||calc)){const n=seg.skidDays?parseFloat(seg.skidDays):(Math.ceil(calc.totCrewHrs/HOURS_PER_DAY)||1);if(n>0)allItems.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(n*300,markupPct)),description:"Bobcat MT100 skid steer — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});}
    });
    onAdd(allItems);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    {segs.map(seg=>{
      const calc=getCalc(seg);
      const s=(k,v)=>set(seg._id,k,v);
      const summary=calc?seg.lf+" LF "+seg.drainType+" — "+fmt(Math.round(applyMarkup(calc.rawCost,markupPct))):"";
      return<div key={seg._id} style={{marginBottom:4}}>
        <SegHeader seg={seg} onToggle={()=>toggle(seg._id)} onRemove={()=>remove(seg._id)} onLabelChange={v=>setLabel(seg._id,v)} summary={summary} price={calc?Math.round(applyMarkup(calc.rawCost,markupPct)):null} canRemove={segs.length>1}/>
        {seg._open&&<div style={{border:"1px solid "+C.accent,borderTop:"none",borderRadius:"0 0 7px 7px",overflow:"hidden"}}>
          <Sec title="Drainage Details" icon="💧">
            <Inp label="Label" value={seg._label} onChange={v=>setLabel(seg._id,v)} placeholder="e.g. Rear yard French drain"/>
            <div><Label>Type</Label><Seg options={[{id:"french",label:"French Drain"},{id:"downspout",label:"Downspout Ext."},{id:"channel",label:"Channel Drain"}]} value={seg.drainType} onChange={v=>s("drainType",v)} wrap/></div>
            <Inp label="Linear Footage" value={seg.lf} onChange={v=>s("lf",v)} type="number" suffix="LF" mono/>
            {seg.drainType==="french"&&<><div><Label>Pipe Config</Label><Seg options={[{id:1,label:"Single Pipe"},{id:2,label:"Dual Pipe"}]} value={seg.numPipes} onChange={v=>s("numPipes",v)}/></div>{calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Stone: {fmtD(calc.stoneTons,1)} tons | Fabric: {fmtD(parseFloat(seg.lf)*1.10,0)} LF</div>}</>}
            {seg.drainType==="downspout"&&<Inp label="Hookups at gutter" value={seg.numHookups} onChange={v=>s("numHookups",v)} type="number" mono/>}
            {seg.drainType==="downspout"?<Toggle label="Mini Excavator available" checked={!!seg.hasExcavator} onChange={v=>s("hasExcavator",v)}/>:<ET d={seg} set={s}/>}
            {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Trench labor: <span style={{color:C.accent,fontWeight:700}}>{seg.drainType==="french"?(seg.hasExcavator||seg.hasMiniSkid?"1.0x full setup":"3.33x hand"):(seg.hasExcavator?"1.0x excavator":"hand")}</span></div>}
          </Sec>
          <Sec title="Discharge Method" icon="🔀">
            <Seg options={DISCHARGE_OPTIONS} value={seg.dischargeType} onChange={v=>s("dischargeType",v)} wrap/>
            {(seg.dischargeType==="channel"||seg.dischargeType==="custom")&&<><Inp label="Discharge labor hours" value={seg.dischargeHrManual||""} onChange={v=>s("dischargeHrManual",v===""?null:v)} type="number" suffix="h" mono/><div><Label>Discharge notes</Label><textarea value={seg.dischargeNotes} onChange={e=>s("dischargeNotes",e.target.value)} rows={2} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div></>}
          </Sec>
          {seg.drainType==="french"&&<Sec title="Finish — Trench Cover" icon="🌱">
            <div><Label>Finish Type</Label><Seg options={[{id:"none",label:"None"},{id:"topsoil3",label:'3" Topsoil'},{id:"topsoil_sod",label:"Topsoil + Sod"},{id:"topsoil_seed",label:"Topsoil + Seed + Straw"}]} value={seg.finishType} onChange={v=>s("finishType",v)} wrap/></div>
            {seg.finishType!=="none"&&seg.lf&&<Row2><Inp label="Topsoil CY" value={seg.topsoilCY} onChange={v=>s("topsoilCY",v)} type="number" suffix="CY" mono placeholder={String(Math.max(0.5,Math.ceil((parseFloat(seg.lf)*1.0*(seg.finishType==="topsoil_sod"?2.5:3)/12/27)*2)/2))}/>{seg.finishType==="topsoil_sod"&&<Inp label="Sod pallets" value={seg.sodSF} onChange={v=>s("sodSF",v)} type="number" mono placeholder="1"/>}{seg.finishType==="topsoil_seed"&&<Inp label="Seed bags" value={seg.seedBags} onChange={v=>s("seedBags",v)} type="number" suffix="bags" mono placeholder="0.25"/>}</Row2>}
            {seg.finishType==="topsoil_seed"&&<Inp label="Straw bales" value={seg.strawBales} onChange={v=>s("strawBales",v)} type="number" suffix="bales" mono placeholder="1"/>}
          </Sec>}
          {calc&&<Sec title="Labor and Materials" icon="⏱️">
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <SL label={"Trench+install ("+fmtD(calc.estHrs,1)+"h est)"} value={fmt(calc.laborCost)} color={C.warn}/>
              {seg.drainType==="french"&&<><SL label={"4\" pipe ("+fmtD(parseFloat(seg.lf)*1.10,0)+" LF x $2.50)"} value={fmt(parseFloat(seg.lf)*1.10*(seg.numPipes>=2?2:1)*2.50)}/><SL label={"Fabric ("+fmtD(parseFloat(seg.lf)*1.10,0)+" LF x $1.20)"} value={fmt(parseFloat(seg.lf)*1.10*1.20)}/><SL label={"Drainage stone ("+fmtD(calc.stoneTons,1)+" tons x $60)"} value={fmt(calc.stoneTons*FRENCH_DRAIN_STONE_PER_TON)}/></>}
              <SL label="Raw total" value={fmt(calc.rawCost)} bold/>
            </div>
            <Inp label="Override labor hours" value={seg.hrManual||""} onChange={v=>s("hrManual",v===""?null:v)} type="number" suffix="h" mono placeholder={calc?fmtD(calc.estHrs,1)+" est":""}/>
            <DB cyOut={0} tonsIn={calc.stoneTons} tc={seg.tc} dc={seg.dc} onTC={v=>s("tc",v)} onDC={v=>s("dc",v)}/>
            <Inp label="Material Delivery ($)" value={seg.matDelivCost} onChange={v=>s("matDelivCost",v)} type="number" suffix="$" mono placeholder="pipe, fabric delivery"/>
            <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={seg.crewSize} onChange={v=>s("crewSize",v)}/></div>
            {(seg.hasExcavator||seg.hasMiniSkid)&&<Row2>
              {seg.hasExcavator&&<Inp label="Kubota U27 days" value={seg.excavDays} onChange={v=>s("excavDays",v)} type="number" suffix="days" mono placeholder={calc?String(Math.ceil(calc.totCrewHrs/HOURS_PER_DAY)||1):"0 = no charge"}/>}
              {seg.hasMiniSkid&&<Inp label="Bobcat MT100 days" value={seg.skidDays} onChange={v=>s("skidDays",v)} type="number" suffix="days" mono placeholder={calc?String(Math.ceil(calc.totCrewHrs/HOURS_PER_DAY)||1):"0 = no charge"}/>}
            </Row2>}
            <div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:10,color:C.muted}}>Equipment days default to auto-calc. Enter 0 to omit, or any partial day (e.g. 0.5).</div>
          </Sec>}
        </div>}
      </div>;
    })}
    <button onClick={add} style={{margin:"8px 14px",padding:"8px 0",borderRadius:7,border:"1px dashed "+C.accent,background:C.accent+"11",color:C.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Add Segment</button>
    {totalRaw>0&&<Sec title="Quote Options" icon="💰" accent>
      <MU markupPct={markupPct} rawCost={totalRaw} onChange={setMarkupPct}/>
      <div style={{display:"flex",gap:4}}><button onClick={()=>setSplitMode(false)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.border:C.accent),background:splitMode?"transparent":C.accent+"22",color:splitMode?C.muted:C.accent,fontSize:11,fontWeight:splitMode?400:700,cursor:"pointer"}}>One Line Item</button><button onClick={()=>setSplitMode(true)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.accent:C.border),background:splitMode?C.accent+"22":"transparent",color:splitMode?C.accent:C.muted,fontSize:11,fontWeight:splitMode?700:400,cursor:"pointer"}}>Split by Segment</button></div>
      <AddBtn onClick={addItems} label={"+ Add to Quote"+(segs.length>1?" ("+segs.length+" segments)":"")}/>
    </Sec>}
  </div>;
}

const EXCAV_SEG_DEFAULT={mode:"grade",sqft:"",sodCutDepthIn:1,gradeDepthIn:3,materialOnSite:false,deepDigIn:"",deepGravIn:"",hasExcavator:true,hasMiniSkid:true,hasSodCutter:false,topsoilNeeded:false,topsoilCY:"",crewSize:3,hrManual:null,tc:200,dc:100,matDelivCost:"",excavDays:"",skidDays:""};
function ExcavGradeBuilder({onAdd}){
  const{segs,add,remove,update,toggle,setLabel}=useSegments(EXCAV_SEG_DEFAULT);
  const[markupPct,setMarkupPct]=useState(DM);
  const[splitMode,setSplitMode]=useState(false);
  const set=(id,k,v)=>update(id,k,v);
  const getCalc=(seg)=>seg.sqft?calcExcavGrade(seg):null;
  const totalRaw=segs.reduce((a,seg)=>{const c=getCalc(seg);return a+(c?c.rawCost:0);},0);
  const ML={sodcut:"Sod Cut",grade:"Grading",deep:"Deep Excavation"};
  const addItems=()=>{
    const pairs=segs.map(seg=>({seg,calc:getCalc(seg)})).filter(x=>x.calc);
    if(!pairs.length)return;
    const allItems=[];
    if(splitMode){
      pairs.forEach(({seg,calc})=>{
        const dt=Math.ceil(calc.dirtOut.loose/4);const gl=calc.gravTons>0?Math.ceil(calc.gravTons/5):0;
        const dp=Math.round(applyMarkup(dt*(parseFloat(seg.tc)||200)+gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0),markupPct));
        const egDesc={
          sodcut:["Location: "+seg._label,"Area: ~"+seg.sqft+" SF","","Includes:","- Cut and remove existing sod/lawn to "+(seg.sodCutDepthIn||1)+'" depth',"- Haul off sod material","- Surface cleanup and prep",""].join("\n"),
          grade:["Location: "+seg._label,"Area: ~"+seg.sqft+" SF","","Includes:","- Regrade and reslope area for positive drainage","- Avg depth: "+(seg.gradeDepthIn||3)+"\"","- Remove and haul off approximately "+fmtD(calc.netDigCY,1)+" CY of material ("+Math.ceil(calc.dirtOut.loose/4)+" truckloads)","- Final grading to approved slope","- Cleanup",""].join("\n"),
          deep:["Location: "+seg._label,"Area: ~"+seg.sqft+" SF","","Includes:","- Deep excavation: "+(seg.deepDigIn||0)+"\" total depth","- Remove and haul off approximately "+fmtD(calc.netDigCY,1)+" CY of material ("+Math.ceil(calc.dirtOut.loose/4)+" truckloads)",seg.deepGravIn?("- Install "+seg.deepGravIn+"\" compacted gravel base"):"","- Final grade and prep","- Cleanup",""].filter(Boolean).join("\n"),
        }[seg.mode]||ML[seg.mode]+" — "+seg.sqft+" SF";
        allItems.push({name:(ML[seg.mode]||"Excavation")+" — "+seg._label,price:Math.round(applyMarkup(calc.rawCost,markupPct)),description:egDesc,materials:[]});
        allItems.push({name:"Delivery and Disposal",price:dp,description:"Soil: "+fmtD(calc.dirtOut.loose,1)+" CY ("+dt+" trucks)",materials:[],isDelivery:true});
        if(seg.hasExcavator){const n=seg.excavDays?parseFloat(seg.excavDays):(Math.ceil(calc.estHrs/HOURS_PER_DAY)||1);if(n>0)allItems.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(n*350,markupPct)),description:"Kubota U27 excavator — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});}
        if(seg.hasMiniSkid){const n=seg.skidDays?parseFloat(seg.skidDays):(Math.ceil(calc.estHrs/HOURS_PER_DAY)||1);if(n>0)allItems.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(n*300,markupPct)),description:"Bobcat MT100 skid steer — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});}
      });
    } else {
      const totalRawAll=pairs.reduce((a,{calc})=>a+calc.rawCost,0);
      const totalDeliv=pairs.reduce((a,{seg,calc})=>{const dt=Math.ceil(calc.dirtOut.loose/4);const gl=calc.gravTons>0?Math.ceil(calc.gravTons/5):0;return a+dt*(parseFloat(seg.tc)||200)+gl*(parseFloat(seg.dc)||100)+(parseFloat(seg.matDelivCost)||0);},0);
      allItems.push({name:"Excavation and Grading",price:Math.round(applyMarkup(totalRawAll,markupPct)),description:pairs.map(({seg})=>seg._label+": "+seg.sqft+" SF "+ML[seg.mode]).join("\n"),materials:[]});
      allItems.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(totalDeliv,markupPct)),description:"Combined excavation disposal",materials:[],isDelivery:true});
      const exExcavDays=pairs.reduce((a,{seg,calc})=>{if(!seg.hasExcavator)return a;return a+(seg.excavDays?parseFloat(seg.excavDays):(Math.ceil(calc.estHrs/HOURS_PER_DAY)||1));},0);
      const exSkidDays=pairs.reduce((a,{seg,calc})=>{if(!seg.hasMiniSkid)return a;return a+(seg.skidDays?parseFloat(seg.skidDays):(Math.ceil(calc.estHrs/HOURS_PER_DAY)||1));},0);
      if(exExcavDays>0)allItems.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(exExcavDays*350,markupPct)),description:"Kubota U27 excavator — "+exExcavDays+" day"+(exExcavDays!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});
      if(exSkidDays>0)allItems.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(exSkidDays*300,markupPct)),description:"Bobcat MT100 skid steer — "+exSkidDays+" day"+(exSkidDays!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});
    }
    onAdd(allItems);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    {segs.map(seg=>{
      const calc=getCalc(seg);
      const s=(k,v)=>set(seg._id,k,v);
      const summary=calc?seg.sqft+" SF "+ML[seg.mode]+" — "+fmt(Math.round(applyMarkup(calc.rawCost,markupPct))):"";
      return<div key={seg._id} style={{marginBottom:4}}>
        <SegHeader seg={seg} onToggle={()=>toggle(seg._id)} onRemove={()=>remove(seg._id)} onLabelChange={v=>setLabel(seg._id,v)} summary={summary} price={calc?Math.round(applyMarkup(calc.rawCost,markupPct)):null} canRemove={segs.length>1}/>
        {seg._open&&<div style={{border:"1px solid "+C.accent,borderTop:"none",borderRadius:"0 0 7px 7px",overflow:"hidden"}}>
          <Sec title="Excavation and Grading" icon="⛏️">
            <Inp label="Label" value={seg._label} onChange={v=>setLabel(seg._id,v)} placeholder="e.g. Rear yard regrading"/>
            <div><Label>Mode</Label><Seg options={[{id:"sodcut",label:"Sod Cut",sub:'Top 1-2"'},{id:"grade",label:"Grading"},{id:"deep",label:"Deep Excav",sub:'3"+'}]} value={seg.mode} onChange={v=>s("mode",v)} wrap/></div>
            <Inp label="Area" value={seg.sqft} onChange={v=>s("sqft",v)} type="number" suffix="SF" mono/>
            {seg.mode==="sodcut"&&<><div><Label>Cut Depth</Label><Seg options={[{id:1,label:'1"'},{id:2,label:'2"'}]} value={seg.sodCutDepthIn} onChange={v=>s("sodCutDepthIn",v)}/></div><ET d={seg} set={s} sc/></>}
            {seg.mode==="grade"&&<><Inp label="Avg Depth" value={seg.gradeDepthIn} onChange={v=>s("gradeDepthIn",v)} type="number" suffix="in" mono/><Toggle label="Material already on site (faster)" checked={!!seg.materialOnSite} onChange={v=>s("materialOnSite",v)}/><ET d={seg} set={s}/></>}
            {seg.mode==="deep"&&<><Row2><Inp label="Dig Depth" value={seg.deepDigIn} onChange={v=>s("deepDigIn",v)} type="number" suffix="in" mono/><Inp label="Gravel Depth" value={seg.deepGravIn} onChange={v=>s("deepGravIn",v)} type="number" suffix="in" mono/></Row2><ET d={seg} set={s}/></>}
            <Toggle label="Topsoil delivery needed" checked={!!seg.topsoilNeeded} onChange={v=>s("topsoilNeeded",v)}/>
            {seg.topsoilNeeded&&<Inp label="Topsoil CY" value={seg.topsoilCY} onChange={v=>s("topsoilCY",v)} type="number" suffix="CY" mono/>}
          </Sec>
          {calc&&<Sec title="Labor and Cost" icon="⏱️">
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              {calc.netDigCY>0&&<SL label={"Dirt: "+fmtD(calc.netDigCY,1)+" CY · "+calc.dirtOut.trucks+" trucks"} value=""/>}
              {calc.gravTons>0&&<SL label={"Gravel: "+fmtD(calc.gravTons,1)+" tons · "+calc.stoneIn.loads+" loads"} value=""/>}
              <SL label={"Est crew-hours"} value={fmtD(calc.estHrs,1)+"h = "+calc.jobDays+"d"} bold/>
              <SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/>
              <SL label="Raw total" value={fmt(calc.rawCost)} bold/>
            </div>
            <Inp label="Override hours" value={seg.hrManual||""} onChange={v=>s("hrManual",v===""?null:v)} type="number" suffix="h" mono placeholder={calc?fmtD(calc.estHrs,1)+" est":""}/>
            <DB cyOut={calc.dirtOut.loose} tonsIn={calc.gravTons} tc={seg.tc} dc={seg.dc} onTC={v=>s("tc",v)} onDC={v=>s("dc",v)}/>
            <Inp label="Material Delivery ($)" value={seg.matDelivCost} onChange={v=>s("matDelivCost",v)} type="number" suffix="$" mono placeholder="topsoil, gravel delivery"/>
            <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={seg.crewSize} onChange={v=>s("crewSize",v)}/></div>
          </Sec>}
        </div>}
      </div>;
    })}
    <button onClick={add} style={{margin:"8px 14px",padding:"8px 0",borderRadius:7,border:"1px dashed "+C.accent,background:C.accent+"11",color:C.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Add Segment</button>
    {totalRaw>0&&<Sec title="Quote Options" icon="💰" accent>
      <MU markupPct={markupPct} rawCost={totalRaw} onChange={setMarkupPct}/>
      <div style={{display:"flex",gap:4}}><button onClick={()=>setSplitMode(false)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.border:C.accent),background:splitMode?"transparent":C.accent+"22",color:splitMode?C.muted:C.accent,fontSize:11,cursor:"pointer"}}>One Line Item</button><button onClick={()=>setSplitMode(true)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.accent:C.border),background:splitMode?C.accent+"22":"transparent",color:splitMode?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>Split by Segment</button></div>
      <AddBtn onClick={addItems} label={"+ Add to Quote"+(segs.length>1?" ("+segs.length+" segments)":"")}/>
    </Sec>}
  </div>;
}

const SOD_SEG_DEFAULT={sqft:"",palletSize:"600",topsoilNeeded:false,topsoilCY:"",deliveryCost:"",soilRemovalCost:"",hasSodCutter:true,hasExcavator:false,hasMiniSkid:true,crewSize:3,matDelivCost:"",excavDays:"",skidDays:"",ovgSod:10,ovgTopsoil:10};
function SodBuilder({onAdd}){
  const{segs,add,remove,update,toggle,setLabel}=useSegments(SOD_SEG_DEFAULT);
  const[markupPct,setMarkupPct]=useState(DM);
  const[splitMode,setSplitMode]=useState(false);
  const set=(id,k,v)=>update(id,k,v);
  const getCalc=(seg)=>seg.sqft?calcSod(seg):null;
  const totalRaw=segs.reduce((a,seg)=>{const c=getCalc(seg);return a+(c?c.rawCost:0);},0);
  const addItems=()=>{
    const pairs=segs.map(seg=>({seg,calc:getCalc(seg)})).filter(x=>x.calc);
    if(!pairs.length)return;
    const allItems=[];
    pairs.forEach(({seg,calc})=>{
      const da=(parseFloat(seg.deliveryCost)||0)+(parseFloat(seg.soilRemovalCost)||0)+(parseFloat(seg.matDelivCost)||0);
      const lbl=splitMode?" — "+seg._label:"";
      const ovgS=(seg.ovgSod||10);const palOrd=Math.ceil(calc.pallets*(1+ovgS/100));
      const sodDesc=["Sod Installation — "+seg._label,"Area: ~"+seg.sqft+" SF","",
        "Materials:",
        palOrd+" pallets sod ("+calc.pSize+" SF/pallet) — "+ovgS+"% overage",
        seg.topsoilNeeded&&seg.topsoilCY?fmtD(parseFloat(seg.topsoilCY)*(1+(seg.ovgTopsoil||10)/100),1)+" CY topsoil":"",
        "","Includes:",
        "- Surface preparation and final grade",
        seg.hasSodCutter?"- Sod cutter for existing lawn removal":"",
        seg.topsoilNeeded?"- Install "+seg.topsoilCY+" CY topsoil and grade":"",
        "- Install "+palOrd+" pallets of fresh sod",
        "- Roll and press for root contact",
        "- Initial watering",
        "- Cleanup"
      ].filter(Boolean).join("\n");
      allItems.push({name:"Sod Installation"+lbl,price:Math.round(applyMarkup(calc.rawCost,markupPct)),description:sodDesc,materials:[]});
      if(da>0)allItems.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(da,markupPct)),description:"Sod delivery and soil removal",materials:[],isDelivery:true});
      if(seg.hasExcavator){const n=seg.excavDays?parseFloat(seg.excavDays):1;if(n>0)allItems.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(n*350,markupPct)),description:"Kubota U27 excavator — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});}
      if(seg.hasMiniSkid){const n=seg.skidDays?parseFloat(seg.skidDays):1;if(n>0)allItems.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(n*300,markupPct)),description:"Bobcat MT100 skid steer — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});}
    });
    onAdd(allItems);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    {segs.map(seg=>{
      const calc=getCalc(seg);
      const s=(k,v)=>set(seg._id,k,v);
      const summary=calc?seg.sqft+" SF — "+fmt(Math.round(applyMarkup(calc.rawCost,markupPct))):"";
      return<div key={seg._id} style={{marginBottom:4}}>
        <SegHeader seg={seg} onToggle={()=>toggle(seg._id)} onRemove={()=>remove(seg._id)} onLabelChange={v=>setLabel(seg._id,v)} summary={summary} price={calc?Math.round(applyMarkup(calc.rawCost,markupPct)):null} canRemove={segs.length>1}/>
        {seg._open&&<div style={{border:"1px solid "+C.accent,borderTop:"none",borderRadius:"0 0 7px 7px",overflow:"hidden"}}>
          <Sec title="Sod Details" icon="🟩">
            <Inp label="Label" value={seg._label} onChange={v=>setLabel(seg._id,v)} placeholder="e.g. Rear lawn"/>
            <Toggle label="Sod Cutter available ($100/day)" checked={!!seg.hasSodCutter} onChange={v=>s("hasSodCutter",v)}/>
            <Inp label="Total Area" value={seg.sqft} onChange={v=>s("sqft",v)} type="number" suffix="SF" mono/>
            <div><Label>Pallet Size</Label><Seg options={[{id:"500",label:"500 SF — $"+SOD_PALLET_500_COST+"/pallet"},{id:"600",label:"600 SF — $"+SOD_PALLET_600_COST+"/pallet"}]} value={seg.palletSize} onChange={v=>s("palletSize",v)} wrap/></div>
            {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>{calc.pallets} pallets | {fmtD(calc.estHrLay,1)}h lay + {fmtD(calc.estHrPrep,1)}h prep = {calc.jobDays}d | Labor: {fmt(calc.laborCost)}</div>}
            <Toggle label="Topsoil delivery needed" checked={!!seg.topsoilNeeded} onChange={v=>s("topsoilNeeded",v)}/>
            {seg.topsoilNeeded&&<Inp label="Topsoil CY" value={seg.topsoilCY} onChange={v=>s("topsoilCY",v)} type="number" suffix="CY" mono/>}
            <Row2><Inp label="Sod Delivery ($)" value={seg.deliveryCost} onChange={v=>s("deliveryCost",v)} type="number" suffix="$" mono/><Inp label="Soil Removal ($)" value={seg.soilRemovalCost} onChange={v=>s("soilRemovalCost",v)} type="number" suffix="$" mono/></Row2>
            <Inp label="Material Delivery ($)" value={seg.matDelivCost} onChange={v=>s("matDelivCost",v)} type="number" suffix="$" mono placeholder="additional material"/>
            <ET d={seg} set={s} sc/>
            {(seg.hasExcavator||seg.hasMiniSkid)&&<Row2>
              {seg.hasExcavator&&<Inp label="Kubota U27 days" value={seg.excavDays} onChange={v=>s("excavDays",v)} type="number" suffix="days" mono placeholder="1"/>}
              {seg.hasMiniSkid&&<Inp label="Bobcat MT100 days" value={seg.skidDays} onChange={v=>s("skidDays",v)} type="number" suffix="days" mono placeholder="1"/>}
            </Row2>}
            <div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:10,color:C.muted}}>Equipment adds as a separate line item. Enter 0 to omit.</div>
            <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={seg.crewSize} onChange={v=>s("crewSize",v)}/></div>
          </Sec>
        </div>}
      </div>;
    })}
    <button onClick={add} style={{margin:"8px 14px",padding:"8px 0",borderRadius:7,border:"1px dashed "+C.accent,background:C.accent+"11",color:C.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Add Segment</button>
    {totalRaw>0&&<Sec title="Quote Options" icon="💰" accent><MU markupPct={markupPct} rawCost={totalRaw} onChange={setMarkupPct}/><div style={{display:"flex",gap:4}}><button onClick={()=>setSplitMode(false)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.border:C.accent),background:splitMode?"transparent":C.accent+"22",color:splitMode?C.muted:C.accent,fontSize:11,cursor:"pointer"}}>One Line Item</button><button onClick={()=>setSplitMode(true)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.accent:C.border),background:splitMode?C.accent+"22":"transparent",color:splitMode?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>Split by Segment</button></div><AddBtn onClick={addItems} label={"+ Add to Quote"+(segs.length>1?" ("+segs.length+" segments)":"")}/></Sec>}
  </div>;
}

function EdgeBuilder({onAdd}){
  const[d,setD]=useState({edgeType:"steel",lf:"",crewSize:3,markupPct:DM,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const et=EDGING_TYPES.find(e=>e.id===d.edgeType)||EDGING_TYPES[0];
  const lfN=parseFloat(d.lf)||0;
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const rc=lfN>0?(et.clientPerLf?lfN*et.clientPerLf:lfN/et.lfPerManHr*crew.rate):0;
  const addItems=()=>{
    const desc=[et.label+" installation — "+lfN+" LF",...(d.loc?["Location: "+d.loc]:[]),et.sub||"","","Includes:","- Layout and installation per design",...(d.edgeType.startsWith("curb")?["- Trench excavation","- Fiber-reinforced concrete base"]:[]),"- Final cleanup"];
    onAdd([{name:et.label+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rc,d.markupPct)),description:desc.join("\n"),materials:[]}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Edging" icon="📐">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. All front bed borders"/>
      <div style={{display:"flex",flexDirection:"column",gap:4}}>{EDGING_TYPES.map(e=><button key={e.id} onClick={()=>set("edgeType",e.id)} style={{padding:"7px 10px",borderRadius:6,border:"1px solid "+(d.edgeType===e.id?C.accent:C.border),background:d.edgeType===e.id?C.accent+"18":"transparent",color:d.edgeType===e.id?C.accent:C.muted,fontSize:12,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between"}}><span style={{fontWeight:d.edgeType===e.id?700:400}}>{e.label}</span><span style={{fontFamily:C.mono,fontSize:11}}>{e.clientPerLf?"$"+e.clientPerLf+"/LF":e.lfPerManHr?e.lfPerManHr+" LF/hr":""}</span></button>)}</div>
      <Inp label="Linear Footage" value={d.lf} onChange={v=>set("lf",v)} type="number" suffix="LF" mono/>
      {lfN>0&&<div style={{background:C.faint,borderRadius:6,padding:"8px 10px"}}><SL label={et.clientPerLf?lfN+" LF x $"+et.clientPerLf:lfN+" LF / "+et.lfPerManHr+" LF/hr"} value={fmt(rc)} bold/></div>}
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>
    {lfN>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rc} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}

const STONES_SEG_DEFAULT={tab:"gravel",layers:[{id:1,stoneType:"pea_3q",sf:"",depth_in:"3",dig_in:""}],ss:[{id:1,qty:"",base:"grass",area:"",dig_in:"4",base_in:"3"}],boulders:"",hasExcavator:true,hasMiniSkid:true,crewSize:3,dc:100,tc:200,matDelivCost:"",excavDays:"",skidDays:""};
function StonesBuilder({onAdd}){
  const{segs,add,remove,update,toggle,setLabel}=useSegments(STONES_SEG_DEFAULT);
  const[markupPct,setMarkupPct]=useState(DM);
  const[splitMode,setSplitMode]=useState(false);
  const set=(id,k,v)=>update(id,k,v);
  const getCalc=(seg)=>calcStones({layers:seg.layers,steppingStones:seg.ss,boulders:seg.boulders,hasExcavator:seg.hasExcavator,hasMiniSkid:seg.hasMiniSkid,crewSize:seg.crewSize,markupPct});
  const totalRaw=segs.reduce((a,seg)=>{const c=getCalc(seg);return a+(c?c.rawCost:0);},0);
  const addItems=()=>{
    const pairs=segs.map(seg=>({seg,calc:getCalc(seg)})).filter(x=>x.calc&&x.calc.rawCost>0);
    if(!pairs.length)return;
    const allItems=[];
    pairs.forEach(({seg,calc})=>{
      const gl=Math.ceil(calc.totalTons/5);const dt=Math.ceil(calc.dirtOut.loose/4);
      const dp=Math.round(applyMarkup(gl*(parseFloat(seg.dc)||100)+dt*(parseFloat(seg.tc)||200)+(parseFloat(seg.matDelivCost)||0),markupPct));
      const lbl=splitMode?" — "+seg._label:"";
      const stonesDesc=["Stone/Gravel Installation — "+seg._label,
        "Total material: "+fmtD(calc.totalTons,1)+" tons",
        "","Materials:",
        ...seg.layers.filter(l=>l.sf&&l.stoneType).map(l=>{
          const st=STONE_TYPES.find(x=>x.id===l.stoneType)||{label:l.stoneType};
          const t=fmtD((parseFloat(l.sf)*1.10*(parseFloat(l.depth_in)||3)/12)/27*1.6,1);
          return st.label+" — "+l.sf+" SF at "+l.depth_in+"\", "+t+" tons";
        }),
        "","Includes:",
        ...seg.layers.filter(l=>l.sf&&l.dig_in).map(l=>"- Excavate "+l.dig_in+"\" depth for "+l.sf+" SF area"),
        "- Spread and grade material",
        "- Final cleanup",
      ].filter(Boolean).join("\n");
      allItems.push({name:"Stone and Gravel — "+seg._label,price:calc.clientPrice,description:stonesDesc,materials:[]});
      allItems.push({name:"Delivery and Disposal",price:dp,description:"Stone: "+fmtD(calc.totalTons,1)+" tons ("+gl+" loads)",materials:[],isDelivery:true});
      if(seg.hasExcavator){const n=seg.excavDays?parseFloat(seg.excavDays):(Math.ceil(calc.actHrs/HOURS_PER_DAY)||1);if(n>0)allItems.push({name:"Equipment — Kubota U27 Excavator",price:Math.round(applyMarkup(n*350,markupPct)),description:"Kubota U27 excavator — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"kubota_u27",equipBaseName:"Equipment — Kubota U27 Excavator"});}
      if(seg.hasMiniSkid){const n=seg.skidDays?parseFloat(seg.skidDays):(Math.ceil(calc.actHrs/HOURS_PER_DAY)||1);if(n>0)allItems.push({name:"Equipment — Bobcat MT100 Skid Steer",price:Math.round(applyMarkup(n*300,markupPct)),description:"Bobcat MT100 skid steer — "+n+" day"+(n!==1?"s":""),materials:[],isEquipment:true,equipKey:"bobcat_mt100",equipBaseName:"Equipment — Bobcat MT100 Skid Steer"});}
    });
    onAdd(allItems);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    {segs.map(seg=>{
      const calc=getCalc(seg);
      const s=(k,v)=>set(seg._id,k,v);
      const addLayer=()=>s("layers",[...seg.layers,{id:Date.now(),stoneType:"pea_3q",sf:"",depth_in:"3",dig_in:""}]);
      const updLayer=(id,k,v)=>s("layers",seg.layers.map(x=>x.id===id?{...x,[k]:v}:x));
      const rmLayer=(id)=>s("layers",seg.layers.length>1?seg.layers.filter(x=>x.id!==id):seg.layers);
      const summary=calc&&calc.rawCost>0?fmtD(calc.totalTons,1)+" tons — "+fmt(Math.round(applyMarkup(calc.rawCost,markupPct))):"";
      return<div key={seg._id} style={{marginBottom:4}}>
        <SegHeader seg={seg} onToggle={()=>toggle(seg._id)} onRemove={()=>remove(seg._id)} onLabelChange={v=>setLabel(seg._id,v)} summary={summary} price={calc&&calc.rawCost>0?Math.round(applyMarkup(calc.rawCost,markupPct)):null} canRemove={segs.length>1}/>
        {seg._open&&<div style={{border:"1px solid "+C.accent,borderTop:"none",borderRadius:"0 0 7px 7px",overflow:"hidden"}}>
          <div style={{display:"flex",gap:4,padding:"8px 14px",background:C.card}}>{[["gravel","Gravel / Rock"],["stepping","Stepping Stones"],["boulders","Boulders"]].map(([id,lbl])=><button key={id} onClick={()=>s("tab",id)} style={{flex:1,padding:"5px 0",borderRadius:6,border:"1px solid "+(seg.tab===id?C.accent:C.border),background:seg.tab===id?C.accent+"22":"transparent",color:seg.tab===id?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>{lbl}</button>)}</div>
          {seg.tab==="gravel"&&<div>
            {seg.layers.map((l,i)=>{
              const st=STONE_TYPES.find(s2=>s2.id===l.stoneType)||STONE_TYPES[0];
              const sf=parseFloat(l.sf)||0,dep=parseFloat(l.depth_in)||3;
              const tons=sf>0?(sf*1.10*dep/12)/27*1.6:0;
              return<div key={l.id} style={{padding:"10px 14px",borderBottom:"1px solid "+C.faint}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><Label>Layer {i+1}</Label>{seg.layers.length>1&&<button onClick={()=>rmLayer(l.id)} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:11}}>Remove</button>}</div>
                <div style={{marginBottom:8}}><Seg options={STONE_TYPES} value={l.stoneType} onChange={v=>updLayer(l.id,"stoneType",v)} wrap small/></div>
                <Row3><Inp label="Area (SF)" value={l.sf} onChange={v=>updLayer(l.id,"sf",v)} type="number" suffix="SF" mono small/><Inp label="Depth (in)" value={l.depth_in} onChange={v=>updLayer(l.id,"depth_in",v)} type="number" suffix="in" mono small/><Inp label="Dig depth" value={l.dig_in} onChange={v=>updLayer(l.id,"dig_in",v)} type="number" suffix="in" mono small placeholder="opt"/></Row3>
                {sf>0&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",marginTop:6}}><SL label="Tons" value={fmtD(tons,1)}/><SL label="Stone cost" value={fmt(tons*st.pricePerTon)}/></div>}
              </div>;
            })}
            <div style={{padding:"8px 14px"}}><button onClick={addLayer} style={{fontSize:11,color:C.accent,background:"none",border:"none",cursor:"pointer"}}>+ Add layer</button></div>
          </div>}
          {seg.tab==="boulders"&&<div style={{padding:"10px 14px"}}><Inp label="Number of Boulders" value={seg.boulders} onChange={v=>s("boulders",v)} type="number" mono/>{parseFloat(seg.boulders)>0&&<div style={{background:C.faint,borderRadius:6,padding:"8px 10px",marginTop:8}}><SL label="Material" value={fmt(parseFloat(seg.boulders)*BOULDER_PRICE_EACH)}/><SL label="Install" value={fmtD(parseFloat(seg.boulders)*0.75,1)+" crew-hrs"} color={C.warn}/></div>}</div>}
          <Sec title="Equipment" icon="🟡" defaultOpen={false}>
            <ET d={seg} set={s}/>
            <div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Dig labor: <span style={{color:C.accent,fontWeight:700}}>{seg.hasExcavator?"1.0x full setup":seg.hasMiniSkid?"1.8x skid only":"7.0x hand"}</span></div>
          </Sec>
            {(seg.hasExcavator||seg.hasMiniSkid)&&<Row2>
              {seg.hasExcavator&&<Inp label="Kubota U27 days" value={seg.excavDays} onChange={v=>s("excavDays",v)} type="number" suffix="days" mono placeholder={calc&&calc.actHrs>0?String(Math.ceil(calc.actHrs/HOURS_PER_DAY)||1):"0 = no charge"}/>}
              {seg.hasMiniSkid&&<Inp label="Bobcat MT100 days" value={seg.skidDays} onChange={v=>s("skidDays",v)} type="number" suffix="days" mono placeholder={calc&&calc.actHrs>0?String(Math.ceil(calc.actHrs/HOURS_PER_DAY)||1):"0 = no charge"}/>}
            </Row2>}
            <div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:10,color:C.muted}}>Equipment adds as separate line item. Enter 0 to omit.</div>
          {calc&&calc.rawCost>0&&<Sec title="Cost Breakdown" icon="⏱️">
            <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
              <SL label="Material" value={fmt(calc.totalMatCost)}/><SL label="Labor" value={fmtD(calc.actHrs,1)+"h = "+fmt(calc.laborCost)} color={C.warn}/><SL label="Raw total" value={fmt(calc.rawCost)} bold/>
            </div>
            <DB cyOut={calc.dirtOut.loose} tonsIn={calc.totalTons} tc={seg.tc} dc={seg.dc} onTC={v=>s("tc",v)} onDC={v=>s("dc",v)}/>
            <Inp label="Material Delivery ($)" value={seg.matDelivCost} onChange={v=>s("matDelivCost",v)} type="number" suffix="$" mono placeholder="stone delivery"/>
          </Sec>}
        </div>}
      </div>;
    })}
    <button onClick={add} style={{margin:"8px 14px",padding:"8px 0",borderRadius:7,border:"1px dashed "+C.accent,background:C.accent+"11",color:C.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Add Segment</button>
    {totalRaw>0&&<Sec title="Quote Options" icon="💰" accent><MU markupPct={markupPct} rawCost={totalRaw} onChange={setMarkupPct}/><div style={{display:"flex",gap:4}}><button onClick={()=>setSplitMode(false)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.border:C.accent),background:splitMode?"transparent":C.accent+"22",color:splitMode?C.muted:C.accent,fontSize:11,cursor:"pointer"}}>One Line Item</button><button onClick={()=>setSplitMode(true)} style={{flex:1,padding:"7px 0",borderRadius:6,border:"1px solid "+(splitMode?C.accent:C.border),background:splitMode?C.accent+"22":"transparent",color:splitMode?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>Split by Segment</button></div><AddBtn onClick={addItems} label={"+ Add to Quote"+(segs.length>1?" ("+segs.length+" segments)":"")}/></Sec>}
  </div>;
}

// ── STAGING ─────────────────────────────────────────────────────────────────
function StagingBuilder({onAdd}){
  const[d,setD]=useState({laborHrs:"",excavDays:"",skidDays:"",description:"Poor access requires additional staging and material haul time not included in individual scope items.",crewSize:3,markupPct:DM,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const lc=(parseFloat(d.laborHrs)||0)*d.crewSize*crew.rate;
  const ec=(parseFloat(d.excavDays)||0)*350;
  const sc=(parseFloat(d.skidDays)||0)*300;
  const rc=lc+ec+sc;
  const addItems=()=>{
    if(!rc)return;
    const desc=["Staging and Site Access"+(d.loc?" — "+d.loc:""),"",d.description];
    if(d.laborHrs)desc.push("- Extra crew labor: "+d.laborHrs+" crew-hours");
    if(d.excavDays)desc.push("- Excavator: "+d.excavDays+" days");
    if(d.skidDays)desc.push("- Skid steer: "+d.skidDays+" days");
    onAdd([{name:"Staging and Site Access"+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rc,d.markupPct)),description:desc.join("\n"),materials:[]}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Staging and Access" icon="🚧">
      <Inp label="Location / Access Issue" value={d.loc} onChange={v=>set("loc",v)} placeholder='e.g. 32" gate, tight rear access'/>
      <div><Label>Client Description</Label><textarea value={d.description} onChange={e=>set("description",e.target.value)} rows={3} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
      <Row2><Inp label="Extra Labor (crew-hrs)" value={d.laborHrs} onChange={v=>set("laborHrs",v)} type="number" suffix="h" mono/><div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div></Row2>
      <Row2><Inp label="Excavator (days)" value={d.excavDays} onChange={v=>set("excavDays",v)} type="number" suffix="d" mono/><Inp label="Skid steer (days)" value={d.skidDays} onChange={v=>set("skidDays",v)} type="number" suffix="d" mono/></Row2>
      {rc>0&&<div style={{background:C.faint,borderRadius:6,padding:"8px 10px"}}>{lc>0&&<SL label="Extra labor" value={fmt(lc)}/>}{ec>0&&<SL label="Excavator" value={fmt(ec)}/>}{sc>0&&<SL label="Skid steer" value={fmt(sc)}/>}<SL label="Raw total" value={fmt(rc)} bold/></div>}
    </Sec>
    {rc>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rc} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}

function PlantsBuilder({onAdd}){
  const[mode,setMode]=useState("onsite");
  const[plants,setPlants]=useState([]);const[mp,setMp]=useState(DM);const[dc,setDc]=useState("");const[matDeliv,setMatDeliv]=useState("");const[crew,setCrew]=useState(3);const[loc,setLoc]=useState("");
  const cr=CREW_OPTIONS.find(c=>c.size===crew)||CREW_OPTIONS[1];
  const addPlant=()=>setPlants(p=>[...p,{id:Date.now(),typeId:"3gal_flowering",qty:1}]);
  const upd=(id,k,v)=>setPlants(p=>p.map(x=>x.id===id?{...x,[k]:v}:x));
  const tot=plants.reduce((a,p)=>{const pt=PLANT_TYPES.find(t=>t.id===p.typeId);if(!pt)return a;const q=parseInt(p.qty)||0;return{mat:a.mat+q*pt.matCost*(1+PLANT_MARKUP_PCT/100),hrs:a.hrs+(pt.minPerPerson?q*pt.minPerPerson/60:q*(pt.minPerCrew||60)/60),comp:a.comp+q*pt.compost,fert:a.fert+q*pt.fert};},{mat:0,hrs:0,comp:0,fert:0});
  const ccy=tot.comp/COMPOST_SCOOPS_PER_CY;const cc=ccy*COMPOST_PRICE_CY;
  const fb=Math.ceil(tot.fert/(FERT_HANDFULS_PER_BAG||40));const fc=fb*20;
  const lc_os=(tot.hrs/crew)*crew*cr.rate;const rc_os=lc_os+tot.mat+cc+fc;
  const[to,setTo]=useState({qty1gal:"",qty3gal:"",qty5gal:"",qty15gal:"",qtyBB:"",matCost:"",designName:"",mp:DM,dc:"",matDeliv:"",crew:3});
  const setTO=(k,v)=>setTo(p=>({...p,[k]:v}));
  const toCrew=CREW_OPTIONS.find(c=>c.size===to.crew)||CREW_OPTIONS[1];
  const toHrs=(parseInt(to.qty1gal)||0)*10/60+(parseInt(to.qty3gal)||0)*17/60+(parseInt(to.qty5gal)||0)*20/60+(parseInt(to.qty15gal)||0)*45/60+(parseInt(to.qtyBB)||0)*60/60;
  const toTotalPlants=(parseInt(to.qty1gal)||0)+(parseInt(to.qty3gal)||0)+(parseInt(to.qty5gal)||0)+(parseInt(to.qty15gal)||0)+(parseInt(to.qtyBB)||0);
  const toCompScoops=(parseInt(to.qty1gal)||0)*1+(parseInt(to.qty3gal)||0)*2+(parseInt(to.qty5gal)||0)*3+(parseInt(to.qty15gal)||0)*4+(parseInt(to.qtyBB)||0)*5;
  const toCompCY=toCompScoops/COMPOST_SCOOPS_PER_CY;const toCompCost=toCompCY*COMPOST_PRICE_CY;
  const toFertCost=Math.ceil(toCompScoops/(FERT_HANDFULS_PER_BAG||40))*20;
  const toLaborCost=(toHrs/to.crew)*to.crew*toCrew.rate;
  const toMatCost=parseFloat(to.matCost)||0;
  const toRawCost=toLaborCost+toMatCost+toCompCost+toFertCost;
  const addItems=()=>{
    if(mode==="onsite"){
      const dca=parseFloat(dc)||0;const mda=parseFloat(matDeliv)||0;
      const desc=["Plant installation — "+plants.reduce((a,p)=>a+(parseInt(p.qty)||0),0)+" plants",...(loc?["Location: "+loc]:[]),"","Plant allowance:",...plants.map(p=>{const pt=PLANT_TYPES.find(t=>t.id===p.typeId);return"- ("+p.qty+") "+(pt?.label||"Plant")+" @ $"+(pt?.matCost||0)+"/ea";}),"","Includes:","- Planting hole excavation","- "+fmtD(ccy,2)+" CY compost amended into backfill","- Slow-release fertilizer","- Installation and watering-in","- Cleanup"];
      const items=[{name:"Plant Installation"+(loc?" — "+loc:""),price:Math.round(applyMarkup(rc_os,mp)),description:desc.join("\n"),materials:[]}];
      const td=dca+mda;if(td>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(td,mp)),description:"Plant delivery",materials:[],isDelivery:true});
      onAdd(items);
    } else {
      const dca=parseFloat(to.dc)||0;const mda=parseFloat(to.matDeliv)||0;
      const sizeList=[];if(to.qty1gal)sizeList.push(to.qty1gal+" x 1-gal");if(to.qty3gal)sizeList.push(to.qty3gal+" x 3-gal");if(to.qty5gal)sizeList.push(to.qty5gal+" x 5-gal");if(to.qty15gal)sizeList.push(to.qty15gal+" x 15-gal");if(to.qtyBB)sizeList.push(to.qtyBB+" x B&B");
      const desc=["Plant installation — "+toTotalPlants+" plants",...(to.designName?["Per "+to.designName+" planting design"]:["Per approved planting design"]),"","Quantities: "+sizeList.join(", "),"","Includes:","- All plants per design","- Planting hole excavation","- "+fmtD(toCompCY,2)+" CY compost","- Slow-release fertilizer","- Installation and watering-in","- Cleanup"];
      const items=[{name:"Plant Installation"+(to.designName?" — "+to.designName+" Design":""),price:Math.round(applyMarkup(toRawCost,to.mp)),description:desc.join("\n"),materials:[]}];
      const td=dca+mda;if(td>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(td,to.mp)),description:"Plant/nursery delivery",materials:[],isDelivery:true});
      onAdd(items);
    }
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <div style={{display:"flex",gap:4,padding:"10px 14px",background:C.card,borderBottom:"1px solid "+C.faint}}><button onClick={()=>setMode("onsite")} style={{flex:1,padding:"6px 0",borderRadius:6,border:"1px solid "+(mode==="onsite"?C.accent:C.border),background:mode==="onsite"?C.accent+"22":"transparent",color:mode==="onsite"?C.accent:C.muted,fontSize:12,fontWeight:mode==="onsite"?700:400,cursor:"pointer"}}>On-Site Estimate</button><button onClick={()=>setMode("takeoff")} style={{flex:1,padding:"6px 0",borderRadius:6,border:"1px solid "+(mode==="takeoff"?C.accent:C.border),background:mode==="takeoff"?C.accent+"22":"transparent",color:mode==="takeoff"?C.accent:C.muted,fontSize:12,fontWeight:mode==="takeoff"?700:400,cursor:"pointer"}}>Design Takeoff</button></div>
    {mode==="onsite"&&<Sec title="Plants" icon="🌿">
      <Inp label="Location" value={loc} onChange={setLoc} placeholder="e.g. Front foundation beds"/>
      {plants.map(p=>{const pt=PLANT_TYPES.find(t=>t.id===p.typeId);return<div key={p.id} style={{background:C.faint,borderRadius:7,padding:"8px 10px",display:"flex",gap:8,alignItems:"flex-start"}}><div style={{flex:1}}><select value={p.typeId} onChange={e=>upd(p.id,"typeId",e.target.value)} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11,marginBottom:6}}>{PLANT_TYPES.map(t=><option key={t.id} value={t.id}>{t.label} — ${t.matCost}</option>)}</select>{pt&&<div style={{fontSize:10,color:C.muted}}>{pt.minPerPerson?pt.minPerPerson+" min/plant":pt.minPerCrew+" min crew"} | {pt.compost} shovel compost</div>}</div><div style={{width:60}}><Inp label="Qty" value={p.qty} onChange={v=>upd(p.id,"qty",v)} type="number" mono small/></div><button onClick={()=>setPlants(x=>x.filter(y=>y.id!==p.id))} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:16}}>x</button></div>;})}
      <button onClick={addPlant} style={{padding:"7px 10px",borderRadius:6,border:"1px dashed "+C.border,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer"}}>+ Add Plant Type</button>
      <Inp label="Plant Delivery Cost ($)" value={dc} onChange={setDc} type="number" suffix="$" mono/>
      {plants.length>0&&<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label="Plant material (+20%)" value={fmt(tot.mat)}/><SL label={"Compost ("+fmtD(ccy,2)+" CY)"} value={fmt(cc)}/><SL label="Fertilizer" value={fmt(fc)}/><SL label={"Labor ("+fmtD(tot.hrs,1)+"h)"} value={fmt(lc_os)} color={C.warn}/><SL label="Raw total" value={fmt(rc_os)} bold/></div>}
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={crew} onChange={setCrew}/></div>
    </Sec>}
    {mode==="takeoff"&&<Sec title="Design Takeoff" icon="📋">
      <Inp label="Design Name (optional)" value={to.designName} onChange={v=>setTO("designName",v)} placeholder="e.g. Smith Rear Landscape"/>
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><div style={{color:C.muted,fontSize:9,textTransform:"uppercase",fontWeight:600,marginBottom:8}}>Plant Quantities by Size</div><Row2><Inp label="1-Gal qty" value={to.qty1gal} onChange={v=>setTO("qty1gal",v)} type="number" mono/><Inp label="3-Gal qty" value={to.qty3gal} onChange={v=>setTO("qty3gal",v)} type="number" mono/></Row2><Row2><Inp label="5-Gal qty" value={to.qty5gal} onChange={v=>setTO("qty5gal",v)} type="number" mono/><Inp label="15-Gal qty" value={to.qty15gal} onChange={v=>setTO("qty15gal",v)} type="number" mono/></Row2><Inp label="B&B Trees qty" value={to.qtyBB} onChange={v=>setTO("qtyBB",v)} type="number" mono/></div>
      <Inp label="Total Material Cost ($) — actual supplier cost" value={to.matCost} onChange={v=>setTO("matCost",v)} type="number" suffix="$" mono placeholder="from nursery invoice"/>
      {toTotalPlants>0&&<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>{(parseInt(to.qty1gal)||0)>0&&<SL label={"1-gal: "+to.qty1gal+" × 10min"} value={fmtD((parseInt(to.qty1gal)||0)*10/60,2)+"h"}/>}{(parseInt(to.qty3gal)||0)>0&&<SL label={"3-gal: "+to.qty3gal+" × 17min"} value={fmtD((parseInt(to.qty3gal)||0)*17/60,2)+"h"}/>}{(parseInt(to.qty5gal)||0)>0&&<SL label={"5-gal: "+to.qty5gal+" × 20min"} value={fmtD((parseInt(to.qty5gal)||0)*20/60,2)+"h"}/>}{(parseInt(to.qty15gal)||0)>0&&<SL label={"15-gal: "+to.qty15gal+" × 45min"} value={fmtD((parseInt(to.qty15gal)||0)*45/60,2)+"h"}/>}{(parseInt(to.qtyBB)||0)>0&&<SL label={"B&B: "+to.qtyBB+" × 60min"} value={fmtD((parseInt(to.qtyBB)||0)*60/60,2)+"h"}/>}<div style={{borderTop:"1px solid "+C.border,marginTop:4,paddingTop:4}}/><SL label={"Total labor ("+fmtD(toHrs,2)+"h)"} value={fmt(toLaborCost)} color={C.warn}/><SL label={"Compost ("+fmtD(toCompCY,2)+" CY)"} value={fmt(toCompCost)}/><SL label="Fertilizer" value={fmt(toFertCost)}/><SL label="Plant material" value={fmt(toMatCost)}/><div style={{borderTop:"1px solid "+C.border,marginTop:4,paddingTop:4}}/><SL label="Raw total" value={fmt(toRawCost)} bold/></div>}
      <Inp label="Plant/Nursery Delivery ($)" value={to.dc} onChange={v=>setTO("dc",v)} type="number" suffix="$" mono/>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={to.crew} onChange={v=>setTO("crew",v)}/></div>
    </Sec>}
    {((mode==="onsite"&&plants.length>0)||(mode==="takeoff"&&toTotalPlants>0))&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={mode==="onsite"?mp:to.mp} rawCost={mode==="onsite"?rc_os:toRawCost} onChange={v=>mode==="onsite"?setMp(v):setTO("mp",v)}/>{mode==="onsite"&&<MatDelivInp value={matDeliv} onChange={setMatDeliv} placeholder="nursery delivery"/>}<AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}

function BedBuilder({onAdd}){
  const[d,setD]=useState({sqft:"",mulchDepth:2,needsCleanup:true,needsSnapshot:false,deliveryCost:"",matDelivCost:"",crewSize:3,markupPct:DM,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const sf=parseFloat(d.sqft)||0;
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const mcy=sf>0?Math.ceil((sf*d.mulchDepth/12)/27*1.10):0;
  const mc=mcy*MULCH_PRICE_CY;
  const tmh=mcy*(MULCH_INSTALL_MAN_HR_CY+(d.needsCleanup?MULCH_CLEANUP_MAN_HR_CY:0));
  const sc=d.needsSnapshot?Math.ceil(sf/SNAPSHOT_SQFT_PER_CAN):0;
  const scc=sc*SNAPSHOT_COST_PER_CAN;
  const lc=(tmh+sc*SNAPSHOT_MAN_HR_PER_CAN)/d.crewSize*d.crewSize*crew.rate;
  const rc=lc+mc+scc;
  const addItems=()=>{
    const dca=(parseFloat(d.deliveryCost)||0)+(parseFloat(d.matDelivCost)||0);
    const desc=["Landscape Beds and Mulch"+(d.loc?" — "+d.loc:""),
      "Area: ~"+sf+" SF",
      "","Materials:",
      mcy+" CY hardwood mulch ("+d.mulchDepth+"\" depth)",
      d.needsSnapshot?"Snapshot pre-emergent — "+sc+" can"+(sc!==1?"s":""):"",
      "","Includes:",
      d.needsCleanup?"- Bed weeding, edging, and cleanup":"",
      "- Install "+mcy+" CY hardwood mulch at "+d.mulchDepth+"\" depth",
      "- Rake and grade mulch to even depth",
      d.needsSnapshot?"- Apply Snapshot pre-emergent weed control":"",
      "- Cleanup",
    ].filter(Boolean).join("\n");
    const items=[{name:"Landscape Beds and Mulch"+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rc,d.markupPct)),description:desc.join("\n"),materials:[]}];
    if(dca>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(dca,d.markupPct)),description:"Mulch delivery — "+mcy+" CY",materials:[],isDelivery:true});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Landscape Beds" icon="🍂">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. All foundation beds"/>
      <Inp label="Bed Area" value={d.sqft} onChange={v=>set("sqft",v)} type="number" suffix="SF" mono/>
      <div><Label>Mulch Depth</Label><Seg options={[{id:2,label:'2"'},{id:3,label:'3"'},{id:4,label:'4"'}]} value={d.mulchDepth} onChange={v=>set("mulchDepth",v)}/></div>
      <Toggle label="Bed cleanup / weeding first" checked={!!d.needsCleanup} onChange={v=>set("needsCleanup",v)}/>
      <Toggle label="Snapshot pre-emergent" checked={!!d.needsSnapshot} onChange={v=>set("needsSnapshot",v)}/>
      {sf>0&&<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label={"Mulch ("+mcy+" CY)"} value={fmt(mc)}/>{d.needsSnapshot&&<SL label={"Snapshot ("+sc+" can"+(sc!==1?"s":"")+")"} value={fmt(scc)}/>}<SL label={"Labor ("+fmtD(tmh,1)+" man-hrs)"} value={fmt(lc)} color={C.warn}/><SL label="Raw total" value={fmt(rc)} bold/></div>}
      <Inp label="Mulch Delivery ($)" value={d.deliveryCost} onChange={v=>set("deliveryCost",v)} type="number" suffix="$" mono/>
      <MatDelivInp value={d.matDelivCost} onChange={v=>set("matDelivCost",v)} placeholder="additional material delivery"/>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>
    {sf>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rc} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}

function IrrigationBuilder({onAdd}){
  const[d,setD]=useState({zones:1,hasTrencher:true,crewSize:3,markupPct:DM,hrManual:null,loc:"",notes:"",rentals:[],valveCost:20,headCost:15,valveBoxCost:42,pipePricePerLf:0.30,fittingSize:"small",numHeadsPerZone:6,pipeLfPerZone:50,matDelivCost:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const zones=parseInt(d.zones)||1;
  const est=zones*(d.hasTrencher?IRR_HRS_PER_ZONE_MACHINE:IRR_HRS_PER_ZONE_HAND);
  const act=d.hrManual!==null?parseFloat(d.hrManual):est;
  const rc=act*d.crewSize*crew.rate+(d.rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);
  const valveMatCost=zones*(parseFloat(d.valveCost)||20);
  const headMatCost=zones*(parseInt(d.numHeadsPerZone)||6)*(parseFloat(d.headCost)||15);
  const boxMatCost=zones*(parseFloat(d.valveBoxCost)||42);
  const pipeMatCost=zones*(parseFloat(d.pipeLfPerZone)||50)*(parseFloat(d.pipePricePerLf)||0.30);
  const fittingCost={small:150,medium:300,large:500}[d.fittingSize]||150;
  const totalMatCost=valveMatCost+headMatCost+boxMatCost+pipeMatCost+fittingCost;
  const rcFull=rc+totalMatCost;
  const addItems=()=>{
    const desc=["Irrigation System"+(d.loc?" — "+d.loc:""),
      zones+" zone"+(zones!==1?"s":""),
      d.notes||"",
      "","Materials:",
      "- "+zones+" zone valve"+(zones!==1?"s":"")+" @ $"+d.valveCost+"/ea",
      "- "+(zones*(parseInt(d.numHeadsPerZone)||6))+" spray heads @ $"+d.headCost+"/ea",
      "- "+zones+" valve box"+(zones!==1?"es":"")+" @ $"+d.valveBoxCost+"/ea",
      "- "+(zones*(parseInt(d.pipeLfPerZone)||50))+" LF poly pipe @ $"+(d.pipePricePerLf||0.30)+"/LF",
      "- Fittings package",
      "","Includes:",
      "- Trench and install all pipe "+(d.hasTrencher?"using trencher":"by hand"),
      "- Set valve manifold and valve boxes",
      "- Install heads per zone per design",
      "- Connect to main water supply",
      "- Program controller and test all zones",
      "- Backfill trenches and cleanup",
    ].filter(Boolean).join("\n");
    const items=[{name:"Irrigation System"+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rcFull,d.markupPct)),description:desc.join("\n"),materials:[]}];
    if(parseFloat(d.matDelivCost)>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(parseFloat(d.matDelivCost),d.markupPct)),description:"Irrigation material delivery",materials:[],isDelivery:true});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Irrigation" icon="💦">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Front and rear lawn zones"/>
      <Inp label="Number of Zones" value={d.zones} onChange={v=>set("zones",v)} type="number" mono/>
      <Toggle label="Trencher available" checked={!!d.hasTrencher} onChange={v=>set("hasTrencher",v)}/>
      <div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Install rate: <span style={{color:C.accent,fontWeight:700}}>{d.hasTrencher?"5 crew-hrs/zone (with trencher)":"8 crew-hrs/zone (hand dig)"}</span></div>
      {zones>0&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>{est} crew-hrs = {fmtD(est/HOURS_PER_DAY,1)} days | Labor: {fmt(rc)}</div>}
      <Inp label="Override hours" value={d.hrManual||""} onChange={v=>set("hrManual",v===""?null:v)} type="number" suffix="h" mono placeholder={est+" est"}/>
      <div><Label>Notes (on quote)</Label><textarea value={d.notes} onChange={e=>set("notes",e.target.value)} rows={2} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>
    <Sec title="Materials — Edit as Needed" icon="📦">
      <Row2><Inp label="Valve cost each" value={d.valveCost} onChange={v=>set("valveCost",v)} type="number" suffix="$" mono small/><Inp label="Valve box each" value={d.valveBoxCost} onChange={v=>set("valveBoxCost",v)} type="number" suffix="$" mono small/></Row2>
      <Row2><Inp label="Head cost each" value={d.headCost} onChange={v=>set("headCost",v)} type="number" suffix="$" mono small/><Inp label="Heads per zone" value={d.numHeadsPerZone} onChange={v=>set("numHeadsPerZone",v)} type="number" mono small/></Row2>
      <Row2><Inp label="Pipe ($/LF)" value={d.pipePricePerLf} onChange={v=>set("pipePricePerLf",v)} type="number" suffix="$/LF" mono small/><Inp label="Pipe LF/zone" value={d.pipeLfPerZone} onChange={v=>set("pipeLfPerZone",v)} type="number" suffix="LF" mono small/></Row2>
      <div><Label>Fittings Package</Label><Seg options={[{id:"small",label:"Small $150",sub:"1-3 zones"},{id:"medium",label:"Medium $300",sub:"4-7 zones"},{id:"large",label:"Large $500",sub:"8+ zones"}]} value={d.fittingSize} onChange={v=>set("fittingSize",v)} wrap/></div>
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label={"Valves ("+zones+" × $"+d.valveCost+")"} value={fmt(valveMatCost)}/><SL label={"Valve boxes ("+zones+" × $"+d.valveBoxCost+")"} value={fmt(boxMatCost)}/><SL label={"Heads ("+zones+"z × "+(d.numHeadsPerZone||6)+" × $"+d.headCost+")"} value={fmt(headMatCost)}/><SL label={"Pipe ("+zones+"z × "+(d.pipeLfPerZone||50)+"LF × $"+(d.pipePricePerLf||0.30)+")"} value={fmt(pipeMatCost)}/><SL label={"Fittings ("+(d.fittingSize||"small")+")"} value={fmt(fittingCost)}/><div style={{borderTop:"1px solid "+C.border,marginTop:4,paddingTop:4}}/><SL label="Total materials" value={fmt(totalMatCost)}/><SL label="Labor" value={fmt(rc)} color={C.warn}/><SL label="Raw total" value={fmt(rcFull)} bold/></div>
      <MatDelivInp value={d.matDelivCost} onChange={v=>set("matDelivCost",v)} placeholder="heads, valves, pipe delivery"/>
    </Sec>
    <Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rcFull} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote" disabled={zones<1}/></Sec>
  </div>;
}

function LightingBuilder({onAdd}){
  const[fx,setFx]=useState([]);const[ws,setWs]=useState("medium");const[glf,setGlf]=useState("");const[mp,setMp]=useState(DM);const[matDeliv,setMatDeliv]=useState("");const[loc,setLoc]=useState("");
  const addFx=()=>setFx(f=>[...f,{id:Date.now(),typeId:"nail_path",qty:1}]);
  const wire=WIRE_ALLOTMENTS.find(w=>w.id===ws)||WIRE_ALLOTMENTS[1];
  const fmh=fx.reduce((a,f)=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return a+(ft?ft.manHrs*(parseInt(f.qty)||0):0);},0);
  const gmh=parseFloat(glf)>0?parseFloat(glf)/GROOVE_CUT_LF_PER_HR*LIGHT_CREW_SIZE:0;
  const tmh=wire.manHrs+gmh+fmh;
  const lc=tmh*LIGHT_MAN_HR_RATE;
  const mat=fx.reduce((a,f)=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return a+(ft?ft.matCost*(parseInt(f.qty)||0):0);},0);
  const rc=lc+mat;
  const addItems=()=>{
    const desc=["Landscape Lighting"+(loc?" — "+loc:""),
      "","Materials:",
      ...fx.map(f=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return ft?"- ("+f.qty+") "+ft.label+" @ $"+ft.matCost+"/ea":"";}),
      wire.label+" low-voltage wire ("+wire.wireFt+"ft)",
      parseFloat(glf)>0?("Groove cut: "+glf+" LF"):"",
      "","Includes:",
      "- Layout and stake fixture locations per design",
      "- Run "+wire.label+" low-voltage wire ("+wire.wireFt+"ft)",
      parseFloat(glf)>0?"- Groove cut "+glf+" LF under cap or edge":"",
      "- Install and connect all fixtures",
      "- Mount and program transformer",
      "- Final aim and adjustment of all fixtures",
      "- Cleanup",
    ].filter(Boolean).join("\n");
    const items=[{name:"Landscape Lighting"+(loc?" — "+loc:""),price:Math.round(applyMarkup(rc,mp)),description:desc.join("\n"),materials:[]}];
    if(parseFloat(matDeliv)>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(parseFloat(matDeliv),mp)),description:"Lighting material delivery",materials:[],isDelivery:true});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Lighting" icon="💡">
      <Inp label="Location" value={loc} onChange={setLoc} placeholder="e.g. Front landscape, wall uplights"/>
      <div><Label>Wire Run</Label><Seg options={WIRE_ALLOTMENTS} value={ws} onChange={setWs} wrap/></div>
      <Inp label="Groove Cutting LF (under-cap lights)" value={glf} onChange={setGlf} type="number" suffix="LF" mono/>
      <div><Label>Fixtures</Label>
        {fx.map(f=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return<div key={f.id} style={{display:"flex",gap:6,alignItems:"center",marginBottom:6}}><div style={{flex:2}}><select value={f.typeId} onChange={e=>setFx(x=>x.map(y=>y.id===f.id?{...y,typeId:e.target.value}:y))} style={{width:"100%",padding:"5px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11}}>{LIGHT_FIXTURES.map(x=><option key={x.id} value={x.id}>{x.label} — {x.manHrs}mh — ${x.matCost}</option>)}</select></div><div style={{width:60}}><Inp value={f.qty} onChange={v=>setFx(x=>x.map(y=>y.id===f.id?{...y,qty:v}:y))} type="number" mono small/></div><button onClick={()=>setFx(x=>x.filter(y=>y.id!==f.id))} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:14}}>x</button></div>;})}
        <button onClick={addFx} style={{padding:"5px 10px",borderRadius:5,border:"1px dashed "+C.border,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer"}}>+ Add Fixture</button>
      </div>
      {rc>0&&<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
        <div style={{color:C.muted,fontSize:9,textTransform:"uppercase",fontWeight:600,marginBottom:4}}>Labor</div>
        <SL label={"Wire ("+wire.label+" — "+wire.wireFt+"ft)"} value={wire.manHrs+" man-hrs"}/>
        {gmh>0&&<SL label="Groove cutting" value={fmtD(gmh,1)+" man-hrs"}/>}
        <SL label={"Fixture install ("+fmtD(fmh,1)+" man-hrs)"} value={fmt(lc)} color={C.warn}/>
        <div style={{color:C.muted,fontSize:9,textTransform:"uppercase",fontWeight:600,margin:"6px 0 4px"}}>Fixture Materials</div>
        {fx.map(f=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return ft?<SL key={f.id} label={"("+f.qty+") "+ft.label+" × $"+ft.matCost} value={fmt(ft.matCost*(parseInt(f.qty)||0))}/>:null;})}
        <SL label="Total materials" value={fmt(mat)}/>
        <div style={{borderTop:"1px solid "+C.border,marginTop:4,paddingTop:4}}/>
        <SL label="Raw total" value={fmt(rc)} bold/>
      </div>}
      <MatDelivInp value={matDeliv} onChange={setMatDeliv} placeholder="fixture/transformer delivery"/>
    </Sec>
    {rc>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={mp} rawCost={rc} onChange={setMp}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}

function MobBuilder({onAdd}){
  const[price,setPrice]=useState(385);
  const[desc,setDesc]=useState("Mobilization and site setup.\n\nIncludes:\n- Equipment transport to site\n- Equipment setup and staging\n- Protective mats (removed daily)\n- Marking of irrigation zones and heads\n- Daily equipment removal and site securing\n- Final demobilization and cleanup");
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Mobilization" icon="🚛">
      <Inp label="Price" value={price} onChange={v=>setPrice(v)} type="number" suffix="$" mono/>
      <div><Label>Description</Label><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={7} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
    </Sec>
    <Sec title="" icon="" accent><AddBtn onClick={()=>onAdd([{name:"Mobilization and Setup",price:parseFloat(price)||0,description:desc,materials:[]}])} label="+ Add to Quote" disabled={!price}/></Sec>
  </div>;
}

function DemoBuilder({onAdd}){
  const TMPLS=[{id:"pavers",name:"Demo — Remove Existing Pavers",desc:"Demolition and removal of existing paver surface.\n\nIncludes:\n- Removal and disposal of all existing pavers and base material\n- Grading of exposed subgrade\n- Haul-off and disposal of all debris\n- Site cleanup"},{id:"concrete",name:"Demo — Break and Remove Concrete",desc:"Demolition and removal of existing concrete.\n\nIncludes:\n- Breaking of existing concrete slab\n- Removal and haul-off of all concrete debris\n- Grading of exposed subgrade\n- Site cleanup"},{id:"deck",name:"Demo — Remove Existing Deck",desc:"Demolition and removal of existing deck structure.\n\nIncludes:\n- Deconstruction of deck, posts, and ledger board\n- Haul-off and disposal of all lumber and hardware\n- Site cleanup and grading"}];
  const[t,setT]=useState("pavers");const[name,setName]=useState(TMPLS[0].name);const[desc,setDesc]=useState(TMPLS[0].desc);const[price,setPrice]=useState("");
  const applyT=(id)=>{const tpl=TMPLS.find(x=>x.id===id);if(tpl){setT(id);setName(tpl.name);setDesc(tpl.desc);}};
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Demo" icon="🔨">
      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{TMPLS.map(tpl=><button key={tpl.id} onClick={()=>applyT(tpl.id)} style={{padding:"5px 10px",borderRadius:6,border:"1px solid "+(t===tpl.id?C.accent:C.border),background:t===tpl.id?C.accent+"22":"transparent",color:t===tpl.id?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>{tpl.id==="pavers"?"Remove Pavers":tpl.id==="concrete"?"Break Concrete":"Remove Deck"}</button>)}</div>
      <Inp label="Line Item Name" value={name} onChange={setName}/>
      <Inp label="Price" value={price} onChange={setPrice} type="number" suffix="$" mono/>
      <div><Label>Description</Label><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={6} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
    </Sec>
    <Sec title="" icon="" accent><AddBtn onClick={()=>onAdd([{name,price:parseFloat(price)||0,description:desc,materials:[]}])} label="+ Add to Quote" disabled={!name||!price}/></Sec>
  </div>;
}

function CustomBuilder({onAdd}){
  const[d,setD]=useState({name:"",price:"",description:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Custom Line Item" icon="✏️">
      <Inp label="Name" value={d.name} onChange={v=>set("name",v)} placeholder="e.g. Outdoor lighting allowance"/>
      <Inp label="Price" value={d.price} onChange={v=>set("price",v)} type="number" suffix="$" mono/>
      <div><Label>Description</Label><textarea value={d.description} onChange={e=>set("description",e.target.value)} rows={4} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
    </Sec>
    <Sec title="" icon="" accent><AddBtn onClick={()=>onAdd([{name:d.name,price:parseFloat(d.price)||0,description:d.description,materials:[]}])} label="+ Add to Quote" disabled={!d.name||!d.price}/></Sec>
  </div>;
}

function PresetsBuilder({onAdd}){
  const[sel,setSel]=useState(null);const[qty,setQty]=useState(1);const[tier,setTier]=useState(0);const[mp,setMp]=useState(DM);
  const p=sel?PRESET_ITEMS.find(x=>x.id===sel):null;
  const base=p?.hasTiers?p.tiers[tier]?.price:p?.hasQty?p.unitPrice*qty:p?.price;
  const addItem=()=>{if(!p)return;const nm=p.hasTiers?p.tiers[tier]?.label:p.hasQty?p.label+" (x"+qty+")":p.label;const desc=p.description?p.description(p.hasTiers?p.tiers[tier]:qty):"";onAdd([{name:nm,price:Math.round(applyMarkup(base||0,mp)),description:desc,materials:[]}]);};
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Quick Presets" icon="⚡">
      <div style={{display:"flex",flexDirection:"column",gap:4}}>{PRESET_ITEMS.map(pi=><button key={pi.id} onClick={()=>{setSel(pi.id);setQty(1);setTier(0);}} style={{padding:"7px 10px",borderRadius:6,border:"1px solid "+(sel===pi.id?C.accent:C.border),background:sel===pi.id?C.accent+"18":"transparent",color:sel===pi.id?C.accent:C.muted,fontSize:12,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span>{pi.icon} {pi.label}</span>{pi.isEstimate&&<span style={{fontSize:9,color:C.muted}}>est</span>}</button>)}</div>
    </Sec>
    {p&&<Sec title={p.label} icon={p.icon} accent>
      {p.hasQty&&<Inp label="Quantity" value={qty} onChange={v=>setQty(parseInt(v)||1)} type="number" mono/>}
      {p.hasTiers&&<div>{p.tiers.map((ti,i)=><button key={i} onClick={()=>setTier(i)} style={{width:"100%",marginBottom:4,padding:"7px 10px",borderRadius:6,border:"1px solid "+(tier===i?C.accent:C.border),background:tier===i?C.accent+"18":"transparent",color:tier===i?C.accent:C.muted,fontSize:11,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between"}}><span><strong>{ti.label}</strong><br/><span style={{fontSize:10}}>{ti.sub}</span></span><span style={{fontFamily:C.mono,fontWeight:700}}>{fmt(ti.price)}</span></button>)}</div>}
      {base&&<><MU markupPct={mp} rawCost={base} onChange={setMp}/><AddBtn onClick={addItem} label="+ Add to Quote" disabled={!base}/></>}
    </Sec>}
  </div>;
}

function ClientSearch({onSelect}){
  const[q,setQ]=useState("");const[results,setResults]=useState([]);const[loading,setLoading]=useState(false);const[mode,setMode]=useState("search");
  const[m,setM]=useState({firstName:"",lastName:"",email:"",phone:"",street:"",city:"",state:"DE",zip:""});
  const search=async()=>{
    if(!q.trim())return;
    setLoading(true);
    try{
      const r=await fetch(QUOTE_SHEET_URL+"?action=searchLeads&q="+encodeURIComponent(q));
      const data=await r.json();
      setResults(data.results||[]);
    }catch{setResults([]);}
    finally{setLoading(false);}
  };
  if(mode==="manual"){
    return(
      <div style={{display:"flex",flexDirection:"column",gap:8,padding:"12px 14px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <span style={{color:C.text,fontWeight:700,fontSize:13}}>New Customer</span>
          <button onClick={()=>setMode("search")} style={{color:C.muted,background:"none",border:"none",fontSize:11,cursor:"pointer"}}>Back</button>
        </div>
        <Row2><Inp label="First Name" value={m.firstName} onChange={v=>setM(x=>({...x,firstName:v}))}/><Inp label="Last Name" value={m.lastName} onChange={v=>setM(x=>({...x,lastName:v}))}/></Row2>
        <Row2><Inp label="Email" value={m.email} onChange={v=>setM(x=>({...x,email:v}))}/><Inp label="Phone" value={m.phone} onChange={v=>setM(x=>({...x,phone:v}))}/></Row2>
        <Inp label="Street" value={m.street} onChange={v=>setM(x=>({...x,street:v}))}/>
        <Row3><Inp label="City" value={m.city} onChange={v=>setM(x=>({...x,city:v}))}/><Inp label="State" value={m.state} onChange={v=>setM(x=>({...x,state:v}))}/><Inp label="ZIP" value={m.zip} onChange={v=>setM(x=>({...x,zip:v}))}/></Row3>
        <button onClick={()=>{if(m.firstName)onSelect(m);}} disabled={!m.firstName} style={{width:"100%",padding:10,borderRadius:7,border:"none",background:m.firstName?C.accent:C.border,color:m.firstName?C.bg:C.muted,fontWeight:700,fontSize:13,cursor:m.firstName?"pointer":"not-allowed"}}>Start Quote for {m.firstName||"Customer"}</button>
      </div>
    );
  }
  return(
    <div style={{display:"flex",flexDirection:"column",gap:8,padding:"12px 14px"}}>
      <div style={{color:C.accent,fontWeight:900,fontSize:20,textAlign:"center",marginBottom:4}}>NATIVE GROUNDWORKS</div>
      <div style={{color:C.muted,fontSize:12,textAlign:"center",marginBottom:12}}>Select or add a customer to start a quote</div>
      <div style={{display:"flex",gap:6}}>
        <div style={{flex:1}}><input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==="Enter"&&search()} placeholder="Search by name..." style={{width:"100%",padding:"10px 12px",borderRadius:7,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/></div>
        <button onClick={search} disabled={loading} style={{padding:"0 16px",borderRadius:7,border:"none",background:C.accent,color:C.bg,fontWeight:700,fontSize:13,cursor:"pointer"}}>{loading?"...":"Search"}</button>
      </div>
      {results.map(r=>(<button key={r.row} onClick={()=>onSelect(r)} style={{padding:"10px 12px",borderRadius:7,border:"1px solid "+C.border,background:C.surface,color:C.text,cursor:"pointer",textAlign:"left",fontSize:12}}><div style={{fontWeight:700,fontSize:13}}>{r.firstName} {r.lastName}</div><div style={{color:C.muted,fontSize:11,marginTop:2}}>{r.street} {r.city} | {r.phone}</div></button>))}
      <button onClick={()=>setMode("manual")} style={{padding:"10px 12px",borderRadius:7,border:"1px dashed "+C.border,background:"transparent",color:C.muted,fontSize:12,cursor:"pointer",marginTop:4}}>+ New customer (not in system)</button>
    </div>
  );
}

export default function App(){
  const[client,setClient]=useState(()=>{try{const s=localStorage.getItem("ng_client");return s?JSON.parse(s):null;}catch{return null;}});
  const[items,setItems]=useState(()=>{try{const s=localStorage.getItem("ng_items");return s?JSON.parse(s):[];}catch{return [];}});
  const[scope,setScope]=useState(null);
  const[view,setView]=useState(()=>localStorage.getItem("ng_client")?"build":"client");
  const[disc,setDisc]=useState(()=>localStorage.getItem("ng_disc")||"");
  const[saving,setSaving]=useState(false);
  const[msg,setMsg]=useState("");
  const[qm,setQm]=useState(()=>localStorage.getItem("ng_qm")||"onsite");
  const[editing,setEditing]=useState(null);
  const[restored,setRestored]=useState(false);
  // Auto-save to localStorage whenever quote changes
  useEffect(()=>{
    try{
      if(client)localStorage.setItem("ng_client",JSON.stringify(client));
      localStorage.setItem("ng_items",JSON.stringify(items));
      localStorage.setItem("ng_disc",disc);
      localStorage.setItem("ng_qm",qm);
    }catch(e){}
  },[client,items,disc,qm]);
  const editItem=(id,k,v)=>setItems(l=>l.map(x=>x.id===id?{...x,[k]:k==="price"?Math.round(parseFloat(v)||0):v}:x));
  const del=(id)=>setItems(l=>l.filter(x=>x.id!==id));
  const move=(id,dir)=>{setItems(prev=>{const i=prev.findIndex(x=>x.id===id);if(i<0)return prev;const j=i+dir;if(j<0||j>=prev.length)return prev;const n=[...prev];[n[i],n[j]]=[n[j],n[i]];return n;});};
  const addItems=(newItems)=>{
    const deliv=newItems.filter(i=>i.isDelivery);
    const equip=newItems.filter(i=>i.isEquipment);
    const work=newItems.filter(i=>!i.isDelivery&&!i.isEquipment);
    const newDelivTotal=deliv.reduce((a,d)=>a+d.price,0);
    const newDelivLines=deliv.map(d=>d.description).filter(Boolean);
    setItems(prev=>{
      const existWork=prev.filter(l=>!l.isDelivery&&!l.isEquipment);
      const existDeliv=prev.find(l=>l.isDelivery);
      const existEquip=prev.filter(l=>l.isEquipment);
      const workWithIds=work.map(i=>({...i,id:Date.now()+Math.random()}));
      let delivResult=[];
      if(existDeliv&&newDelivTotal>0){
        const allLines=[...(existDeliv.deliveryLines||[]),...newDelivLines];
        delivResult=[{...existDeliv,price:existDeliv.price+newDelivTotal,deliveryLines:allLines,description:"Delivery and Disposal \u2014 all scopes\n\n"+allLines.join("\n")}];
      }else if(existDeliv){
        delivResult=[existDeliv];
      }else if(newDelivTotal>0){
        delivResult=[{id:"delivery-line",name:"Delivery and Disposal",price:newDelivTotal,isDelivery:true,deliveryLines:newDelivLines,description:"Delivery and Disposal \u2014 all scopes\n\n"+newDelivLines.join("\n"),materials:[]}];
      }
      const equipMap={};
      [...existEquip,...equip].forEach(e=>{
        const key=e.equipKey||e.name;
        if(equipMap[key]){
          const days=(equipMap[key].equipDays||0)+(e.equipDays||0);
          equipMap[key]={...equipMap[key],price:equipMap[key].price+e.price,equipDays:days,description:(e.equipBaseName||e.name)+" \u2014 "+days+" day"+(days!==1?"s":"")};
        }else{
          equipMap[key]={...e,id:"equip-"+key,isEquipment:true,equipDays:e.equipDays||0};
        }
      });
      const mergedEquip=Object.values(equipMap);
      return[...existWork,...workWithIds,...delivResult,...mergedEquip];
    });
    setScope(null);
  };
  const reset=()=>{
    setClient(null);setItems([]);setScope(null);setView("client");setDisc("");setMsg("");setEditing(null);
    try{localStorage.removeItem("ng_client");localStorage.removeItem("ng_items");localStorage.removeItem("ng_disc");localStorage.removeItem("ng_qm");}catch(e){}
  };
  const save=async()=>{
    setSaving(true);setMsg("");
    const total=items.reduce((a,l)=>a+l.price,0)-(parseFloat(disc)||0);
    const payload={action:"saveQuote",id:Date.now().toString(),client,lineItems:items,total,discount:disc,quoteMode:qm,savedAt:Date.now()};
    const doSave=async()=>{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),20000);
      try{
        await fetch(QUOTE_SHEET_URL,{method:"POST",body:JSON.stringify(payload),mode:"no-cors",signal:controller.signal});
        clearTimeout(timeout);
      }catch(e){clearTimeout(timeout);throw e;}
    };
    try{
      await doSave();
      setMsg("\u2714 Quote saved to Sheet");
      try{localStorage.removeItem("ng_items");localStorage.removeItem("ng_disc");}catch(e){}
    }catch(e){
      try{
        setMsg("Retrying...");
        await new Promise(r=>setTimeout(r,2000));
        await doSave();
        setMsg("\u2714 Quote saved to Sheet");
        try{localStorage.removeItem("ng_items");localStorage.removeItem("ng_disc");}catch(e2){}
      }catch(e2){
        setMsg(e2.name==="AbortError"?"Timed out \u2014 check connection and try again":"Save failed \u2014 work saved locally");
      }
    }
    finally{setSaving(false);}
  };
  const sub=items.reduce((a,l)=>a+l.price,0);
  const tot=sub-(parseFloat(disc)||0);
  if(view==="client")return<div style={{background:C.bg,minHeight:"100vh"}}>
    <div style={{background:C.card,padding:"12px 14px",borderBottom:"1px solid "+C.border,display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{color:C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.12em"}}>Quote Builder</span><button onClick={()=>setQm(m=>m==="onsite"?"takeoff":"onsite")} style={{padding:"3px 8px",borderRadius:4,border:"1px solid "+(qm==="takeoff"?C.accent:C.border),background:qm==="takeoff"?C.accent+"22":"transparent",color:qm==="takeoff"?C.accent:C.muted,fontSize:9,cursor:"pointer"}}>{qm==="onsite"?"ON-SITE":"TAKEOFF"}</button></div>
    <ClientSearch onSelect={c=>{setClient(c);setView("build");}}/>
  </div>;
  return<div style={{background:C.bg,minHeight:"100vh",paddingBottom:120}}>
    <div style={{background:C.card,borderBottom:"1px solid "+C.border,padding:"10px 14px",position:"sticky",top:0,zIndex:100}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
        <div><div style={{color:C.accent,fontWeight:900,fontSize:13}}>NATIVE GROUNDWORKS</div><div style={{color:C.text,fontSize:12,fontWeight:600}}>{client?.firstName} {client?.lastName}</div>{client?.street&&<div style={{color:C.muted,fontSize:10}}>{client.street}, {client.city}</div>}</div>
        <div style={{display:"flex",gap:5,flexDirection:"column",alignItems:"flex-end"}}><button onClick={()=>setQm(m=>m==="onsite"?"takeoff":"onsite")} style={{padding:"3px 8px",borderRadius:4,border:"1px solid "+(qm==="takeoff"?C.accent:C.border),background:qm==="takeoff"?C.accent+"22":"transparent",color:qm==="takeoff"?C.accent:C.muted,fontSize:9,cursor:"pointer"}}>{qm==="onsite"?"ON-SITE":"TAKEOFF"}</button><button onClick={reset} style={{padding:"3px 8px",borderRadius:4,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:9,cursor:"pointer"}}>NEW QUOTE</button></div>
      </div>
      <div style={{display:"flex",gap:4}}>{["build","preview"].map(v=><button key={v} onClick={()=>setView(v)} style={{flex:1,padding:"5px 0",borderRadius:5,border:"1px solid "+(view===v?C.accent:C.border),background:view===v?C.accent+"22":"transparent",color:view===v?C.accent:C.muted,fontSize:11,fontWeight:view===v?700:400,cursor:"pointer"}}>{v==="build"?"Build":(items.length>0?"Preview — "+fmt(tot):"Preview")}</button>)}</div>
    </div>
    {view==="build"&&<>
      {!scope&&<div style={{padding:"10px 14px"}}>
        {items.length>0&&<div style={{marginBottom:12}}>
          <div style={{color:C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.1em",fontWeight:600,marginBottom:6}}>Quote Items</div>
          {items.map((l,i)=>{
            const isEd=editing===l.id;
            return<div key={l.id} style={{background:l.isDelivery?C.faint:C.surface,border:"1px solid "+(isEd?C.accent:C.border),borderRadius:7,padding:"8px 10px",marginBottom:5}}>
              {isEd
                ?<div style={{display:"flex",flexDirection:"column",gap:6}}>
                  <input value={l.name} onChange={e=>editItem(l.id,"name",e.target.value)} style={{width:"100%",padding:"5px 8px",borderRadius:5,border:"1px solid "+C.accent,background:C.bg,color:C.text,fontSize:12,fontWeight:600,boxSizing:"border-box"}}/>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}><span style={{color:C.muted,fontSize:11}}>$</span><input type="number" value={l.price} onChange={e=>editItem(l.id,"price",e.target.value)} style={{width:100,padding:"5px 8px",borderRadius:5,border:"1px solid "+C.accent,background:C.bg,color:C.accent,fontSize:14,fontWeight:900,fontFamily:C.mono}}/><button onClick={()=>setEditing(null)} style={{marginLeft:"auto",padding:"4px 12px",borderRadius:5,border:"none",background:C.accent,color:C.bg,fontWeight:700,fontSize:11,cursor:"pointer"}}>Done</button></div>
                  <textarea value={l.description} onChange={e=>editItem(l.id,"description",e.target.value)} rows={3} style={{width:"100%",padding:"5px 8px",borderRadius:5,border:"1px solid "+C.border,background:C.bg,color:C.muted,fontSize:10,boxSizing:"border-box",resize:"vertical"}}/>
                </div>
                :<div style={{display:"flex",gap:8,alignItems:"flex-start"}}>
                  <div style={{flex:1,cursor:"pointer"}} onClick={()=>setEditing(l.id)}>
                    <div style={{color:l.isDelivery?C.muted:C.text,fontSize:12,fontWeight:600}}>{l.name}</div>
                    {l.description&&<div style={{color:C.muted,fontSize:10,marginTop:1}}>{l.description.split("\n").slice(0,2).join(" | ")}</div>}
                    <div style={{color:C.accent+"88",fontSize:9,marginTop:3}}>tap to edit</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:13,cursor:"pointer"}} onClick={()=>setEditing(l.id)}>{fmt(l.price)}</div>
                    <div style={{display:"flex",gap:3,marginTop:4,justifyContent:"flex-end"}}>
                      {i>0&&<button onClick={()=>move(l.id,-1)} style={{width:20,height:20,borderRadius:3,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:10,cursor:"pointer"}}>^</button>}
                      {i<items.length-1&&<button onClick={()=>move(l.id,1)} style={{width:20,height:20,borderRadius:3,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:10,cursor:"pointer"}}>v</button>}
                      <button onClick={()=>del(l.id)} style={{width:20,height:20,borderRadius:3,border:"1px solid "+C.danger+"44",background:"transparent",color:C.danger,fontSize:12,cursor:"pointer"}}>x</button>
                    </div>
                  </div>
                </div>}
            </div>;
          })}
          <div style={{background:C.card,borderRadius:7,padding:"8px 10px",display:"flex",justifyContent:"space-between"}}><span style={{color:C.muted,fontSize:12}}>Running Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:15}}>{fmt(sub)}</span></div>
        </div>}
        <div style={{color:C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.1em",fontWeight:600,marginBottom:8}}>Add Scope</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(100px,1fr))",gap:6}}>
          {SCOPE_TYPES.map(s=><button key={s.id} onClick={()=>setScope(s.id)} style={{padding:"8px 6px",borderRadius:7,border:"1px solid "+C.border,background:C.surface,color:C.muted,fontSize:10,cursor:"pointer",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}><span style={{fontSize:18}}>{s.icon}</span><span style={{fontWeight:500,lineHeight:1.2}}>{s.label}</span></button>)}
        </div>
      </div>}
      {scope&&<div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 14px",background:C.card,borderBottom:"1px solid "+C.faint,position:"sticky",top:68,zIndex:90}}>
          <span style={{color:C.text,fontWeight:700,fontSize:12}}>{(SCOPE_TYPES.find(s=>s.id===scope)||{}).icon} {(SCOPE_TYPES.find(s=>s.id===scope)||{}).label}</span>
          <button onClick={()=>setScope(null)} style={{color:C.muted,background:"none",border:"none",fontSize:11,cursor:"pointer"}}>← Back</button>
        </div>
        {scope==="paver"       &&<PaverBuilder       onAdd={addItems}/>}
        {scope==="wall"        &&<WallBuilder        onAdd={addItems}/>}
        {scope==="steps"       &&<StepsBuilder       onAdd={addItems}/>}
        {scope==="drain"       &&<DrainBuilder       onAdd={addItems}/>}
        {scope==="excav_grade" &&<ExcavGradeBuilder  onAdd={addItems}/>}
        {scope==="sod"         &&<SodBuilder         onAdd={addItems}/>}
        {scope==="bed"         &&<BedBuilder         onAdd={addItems}/>}
        {scope==="plants"      &&<PlantsBuilder      onAdd={addItems}/>}
        {scope==="stones"      &&<StonesBuilder      onAdd={addItems}/>}
        {scope==="edging"      &&<EdgeBuilder        onAdd={addItems}/>}
        {scope==="irrigation"  &&<IrrigationBuilder  onAdd={addItems}/>}
        {scope==="lighting"    &&<LightingBuilder    onAdd={addItems}/>}
        {scope==="staging"     &&<StagingBuilder     onAdd={addItems}/>}
        {scope==="presets"     &&<PresetsBuilder     onAdd={addItems}/>}
        {scope==="mob"         &&<MobBuilder         onAdd={addItems}/>}
        {scope==="demo"        &&<DemoBuilder        onAdd={addItems}/>}
        {scope==="custom"      &&<CustomBuilder      onAdd={addItems}/>}
      </div>}
    </>}
    {view==="preview"&&<div style={{padding:"10px 14px"}}>
      {items.map((l)=><div key={l.id} style={{background:l.isDelivery?C.faint:C.surface,border:"1px solid "+C.border,borderRadius:7,padding:"10px 12px",marginBottom:6,display:"flex",justifyContent:"space-between",gap:8}}>
        <div style={{flex:1}}><div style={{color:C.text,fontSize:13,fontWeight:700}}>{l.name}</div>{l.description&&<div style={{color:C.muted,fontSize:11,marginTop:4,whiteSpace:"pre-line",lineHeight:1.5}}>{l.description}</div>}</div>
        <div style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:14,flexShrink:0}}>{fmt(l.price)}</div>
      </div>)}
      <div style={{background:C.card,borderRadius:8,padding:"12px 14px",marginTop:8}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:C.muted,fontSize:13}}>Subtotal</span><span style={{color:C.text,fontFamily:C.mono,fontWeight:700}}>{fmt(sub)}</span></div>
        {(parseFloat(disc)||0)>0&&<div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:C.muted,fontSize:13}}>Discount</span><span style={{color:C.success,fontFamily:C.mono,fontWeight:700}}>-{fmt(parseFloat(disc))}</span></div>}
        <div style={{display:"flex",justifyContent:"space-between",borderTop:"1px solid "+C.border,paddingTop:8,marginTop:8}}><span style={{color:C.text,fontSize:16,fontWeight:900}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:22}}>{fmt(tot)}</span></div>
      </div>
    </div>}
    <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.card,borderTop:"1px solid "+C.border,padding:"10px 14px",display:"flex",flexDirection:"column",gap:6}}>
      <Row2><Inp label="Discount ($)" value={disc} onChange={setDisc} type="number" suffix="$" mono small/><div style={{display:"flex",alignItems:"flex-end",paddingBottom:2}}><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:18}}>{fmt(tot)}</span></div></Row2>
      <button onClick={save} disabled={saving||items.length===0} style={{width:"100%",padding:11,borderRadius:7,border:"none",background:(saving||!items.length)?C.border:C.accent,color:(saving||!items.length)?C.muted:C.bg,fontWeight:900,fontSize:14,cursor:(saving||!items.length)?"not-allowed":"pointer"}}>{saving?"Saving...":"Save Quote to Sheet"}</button>
      {msg&&<div style={{textAlign:"center",fontSize:11,color:msg.includes("success")?C.success:C.danger}}>{msg}</div>}
      {msg&&msg.includes("success")&&<button onClick={reset} style={{width:"100%",padding:8,borderRadius:6,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer"}}>Clear and Start New Quote</button>}
    </div>
  </div>;
}