// Pair-level influence audit; AI-assisted, scientific review required.
// 2026-12-08 literature screening: "Gaia wide binary parallax uncertainty
// calibration orbital motion" (El-Badry et al. 2021, MNRAS 506 2269,
// https://arxiv.org/abs/2101.05282); "Heintz wide double white dwarf pairs
// erratum" (VizieR J/ApJ/934/148/tablea1, 1591 rows, corrected 2023 ApJ 952 92).
// Established parallax validation and orbital effects; this local diagnostic
// only checks influence on the selected 30-pair diagonal residual summary.
// No novelty, independent observation, binding classification or calibration claim.
// Before running: compare leave-one-pair-out RMS ranges and maximum share of
// summed squared residuals, separately for parallax and two PM dimensions.
// Treat >50% contribution as dominance by one pair (descriptive threshold).
// IDs are kept as strings; errors in mas and mas/yr respectively; z unitless.
// Ignores cross-component covariance, physical depth, perspective and orbital motion.
// Pinned input Git blob: 9e98e306e7df344be3ce477988f0d36c9b4dbe9b.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";

function parse(raw) {
  const [header,...lines] = raw.trim().split(/\r?\n/);
  const keys=header.split(",");
  if(new Set(keys).size!==keys.length) throw Error("duplicate columns");
  return lines.map(line=>{
    const cells=line.split(",");
    if(line.includes('"')||cells.length!==keys.length) throw Error("invalid CSV");
    return Object.fromEntries(keys.map((k,i)=>[k,cells[i]]));
  });
}
function influence(rows, dimensions) {
  if(rows.length<2 || !Number.isInteger(dimensions)||dimensions<1) throw Error("insufficient sample");
  const ids=new Set(rows.map(r=>r.id));
  if(ids.size!==rows.length || rows.some(r=>!r.id||!Number.isFinite(r.q)||r.q<0))
    throw Error("invalid pair contributions");
  const total=rows.reduce((s,r)=>s+r.q,0);
  if(!Number.isFinite(total)) throw Error("overflow");
  const rms=Math.sqrt(total/(rows.length*dimensions));
  const loo=rows.map((r,i)=>({
    id:r.id,rms:Math.sqrt(rows.reduce((s,v,j)=>s+(i===j?0:v.q),0)/((rows.length-1)*dimensions)),
    share:total>0?r.q/total:null
  }));
  const largest=loo.reduce((a,b)=>(b.share??0)>(a.share??0)?b:a);
  return {n:rows.length,rms,loo_min:Math.min(...loo.map(r=>r.rms)),
    loo_max:Math.max(...loo.map(r=>r.rms)),largest_share:largest.share,
    largest_pair:total>0?largest.id:null,dominant:largest.share===null?null:largest.share>0.5};
}
function audit(rows) {
  const num=(r,k)=>{
    if(!r[k]?.trim()||!Number.isFinite(Number(r[k]))) throw Error("invalid "+k);
    return Number(r[k]);
  };
  const z=(r,k)=>{
    const a=num(r,k+"_a_error"),b=num(r,k+"_b_error");
    if(a<=0||b<=0) throw Error("nonpositive uncertainty");
    return (num(r,k+"_a")-num(r,k+"_b"))/Math.hypot(a,b);
  };
  const pairs=rows.map(r=>({id:r.pair_id,p:z(r,"parallax")**2,
    m:z(r,"pmra")**2+z(r,"pmdec")**2}));
  return {parallax:influence(pairs.map(r=>({id:r.id,q:r.p})),1),
    proper_motion:influence(pairs.map(r=>({id:r.id,q:r.m})),2)};
}
function selfTest() {
  const r=influence([{id:"a",q:9},{id:"b",q:1}],1);
  assert.equal(r.rms,Math.sqrt(5)); assert.equal(r.loo_min,1);
  assert.equal(r.loo_max,3); assert.equal(r.largest_share,.9);
  assert.equal(r.largest_pair,"a"); assert.equal(r.dominant,true);
  assert.equal(influence([{id:"a",q:0},{id:"b",q:0}],2).largest_share,null);
  assert.throws(()=>influence([{id:"a",q:1},{id:"a",q:2}],1));
  assert.throws(()=>influence([{id:"a",q:1}],1));
  assert.throws(()=>influence([{id:"a",q:NaN},{id:"b",q:2}],1));
}
selfTest();
const raw=readFileSync(new URL("../data/processed/real_pairs.csv",import.meta.url));
const blob=createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");
if(blob!=="9e98e306e7df344be3ce477988f0d36c9b4dbe9b") throw Error("input changed");
const result=audit(parse(raw.toString("utf8")));
assert.equal(result.parallax.n,30);
assert.equal(result.proper_motion.n,30);
console.log(JSON.stringify({input_git_blob:blob,...result},null,2));
