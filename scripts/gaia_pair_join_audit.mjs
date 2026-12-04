// Gaia retained-sample exact join and chance-alignment sensitivity, 2026-12-04.
// AI-assisted; scientific review required. Run node scripts/gaia_pair_join_audit.mjs.
// Pinned base 7bbfcfb9ab91fbf216c7da9489112ccbf1d0e312; input blobs 9e98e306e7df344be3ce477988f0d36c9b4dbe9b, 938df691cf2be2cbcc860bf2532a11358e351197.
// IDs are strings: a JS Number cannot preserve these 64-bit identifiers.
// Selection fixed before computation: retain all 30 pairs then Chance <= .01,
// .001, .0001. Compare diagonal parallax and proper-motion residual contributions.
// Chance is the catalogue's chance-alignment metric, not a calibrated posterior.
// Angular separation is derived by fetch_data.py from mean parallax and Sep,
// so the geometry check is an internal consistency invariant, not confirmation.
// Diagonal residuals omit Gaia covariance, depth, perspective and orbital motion.
// Counts are descriptive, not calibrated hypothesis tests; selected sample small.
// Literature screening 2026-12-04: Gaia wide binaries parallax difference
// calibration, orbital proper motion; El-Badry et al. 2021 MNRAS 506 2269,
// https://arxiv.org/abs/2101.05282; Gaia DR3 survey properties
// https://doi.org/10.1051/0004-6361/202243940. Already established methods;
// this is a local provenance and selection-sensitivity audit, not a novel calibration.
// Note: data/manifest.csv source label names obsolete J/MNRAS/506/2269,
// whereas its URL and fetch_data.py VIZIER_CATALOG_ID identify J/ApJ/934/148/tablea1.
// No new archive verification or independent observations; original files untouched.
import {readFileSync} from "node:fs";
function parse(s){const [h,...lines]=s.trim().split(/\r?\n/);const keys=h.split(",");return lines.map(l=>{const a=l.split(",");if(l.includes('"')||a.length!==keys.length)throw Error("unexpected CSV format");return Object.fromEntries(keys.map((k,i)=>[k,a[i]]))})}
function audit(ast,cat){const idx=new Map(cat.map(r=>[r.pair_id,r]));if(idx.size!==cat.length||new Set(ast.map(r=>r.pair_id)).size!==ast.length||ast.length!==cat.length)throw Error("pair cardinality mismatch");const ids=new Set();const pairs=ast.map(r=>{const c=idx.get(r.pair_id);if(!c)throw Error("missing pair");for(const k of ["source_id_a","source_id_b"]){if(!/^[1-9]\d{0,18}$/.test(r[k])||BigInt(r[k])>9223372036854775807n||r[k]!==c[k]||ids.has(r[k]))throw Error("invalid, duplicated or mismatched ID");ids.add(r[k])}const num=(o,k)=>{if(!o[k]?.trim()||!Number.isFinite(Number(o[k])))throw Error("invalid "+k);return Number(o[k])};const z=k=>{const a=num(r,k+"_a_error"),b=num(r,k+"_b_error");if(a<=0||b<=0)throw Error("nonpositive error");return (num(r,k+"_a")-num(r,k+"_b"))/Math.hypot(a,b)};const p=(num(r,"parallax_a")+num(r,"parallax_b"))/2;const sep=num(c,"sep_au");const angle=num(r,"separation_arcsec");const chance=num(c,"r_chance_align");if(!(p>0&&sep>0&&angle>0&&chance>=0&&chance<=1))throw Error("invalid geometry or chance metric");return {pair_id:r.pair_id,source_id_a:r.source_id_a,source_id_b:r.source_id_b,chance,relative_geometry_error:Math.abs(angle-sep*p/1000)/angle,zp:z("parallax"),zra:z("pmra"),zdec:z("pmdec")}});const summarize=rows=>{if(!rows.length)return null;const sum=k=>rows.reduce((s,r)=>s+r[k]**2,0);const p=sum("zp"),m=sum("zra")+sum("zdec");return {n:rows.length,parallax_rms_z:Math.sqrt(p/rows.length),pm_rms_z:Math.sqrt(m/(2*rows.length)),parallax_abs_z_gt_1_96:rows.filter(r=>Math.abs(r.zp)>1.96).length,combined_chi2_gt_7_815:rows.filter(r=>r.zp**2+r.zra**2+r.zdec**2>7.814727903251179).length,pm_fraction_of_chi2:p+m?m/(p+m):null}};return {n_pairs:pairs.length,unique_source_ids:ids.size,max_relative_geometry_error:Math.max(...pairs.map(r=>r.relative_geometry_error)),cuts:[1,.01,.001,.0001].map(cut=>({cut,summary:summarize(pairs.filter(r=>r.chance<=cut))})),pairs}}
function test(){const a={pair_id:"x",source_id_a:"1000000000000000001",source_id_b:"1000000000000000002",parallax_a:"10",parallax_b:"10",parallax_a_error:"1",parallax_b_error:"1",pmra_a:"3",pmra_b:"0",pmra_a_error:"1",pmra_b_error:"1",pmdec_a:"0",pmdec_b:"0",pmdec_a_error:"1",pmdec_b_error:"1",separation_arcsec:"2"};const c={pair_id:"x",source_id_a:a.source_id_a,source_id_b:a.source_id_b,sep_au:"200",r_chance_align:"0"};const r=audit([a],[c]);if(r.unique_source_ids!==2||r.max_relative_geometry_error!==0||r.cuts[0].summary.pm_fraction_of_chi2!==1)throw Error("analytic fixture");let rejected=false;try{audit([a],[{...c,source_id_b:"1000000000000000003"}])}catch{rejected=true}if(!rejected)throw Error("ID precision regression")}
test();
const read=p=>parse(readFileSync(new URL(p,import.meta.url),"utf8"));
const result=audit(read("../data/processed/real_pairs.csv"),read("../data/source_catalog.csv"));
console.log(JSON.stringify(result,null,2));
// Identical functions executed in JS on retained data; analytic and observational
// invariants passed. Standalone CLI and new remote CI not yet checked.
// Summary: {"n_pairs":30,"unique_source_ids":60,"max_relative_geometry_error":2.043497011692142e-16,"cuts":[{"cut":1,"summary":{"n":30,"parallax_rms_z":1.255138491579829,"pm_rms_z":11.084186614059316,"parallax_abs_z_gt_1_96":3,"combined_chi2_gt_7_815":12,"pm_fraction_of_chi2":0.9936295495564162}},{"cut":0.01,"summary":{"n":26,"parallax_rms_z":1.3208069363697674,"pm_rms_z":11.893674709591648,"parallax_abs_z_gt_1_96":3,"combined_chi2_gt_7_815":12,"pm_fraction_of_chi2":0.9938716035012374}},{"cut":0.001,"summary":{"n":24,"parallax_rms_z":1.3014212890285628,"pm_rms_z":12.241403369410554,"parallax_abs_z_gt_1_96":3,"combined_chi2_gt_7_815":11,"pm_fraction_of_chi2":0.9943805215642504}},{"cut":0.0001,"summary":{"n":21,"parallax_rms_z":1.3648528932140376,"pm_rms_z":13.077634908384523,"parallax_abs_z_gt_1_96":3,"combined_chi2_gt_7_815":10,"pm_fraction_of_chi2":0.9945834283200019}}]}
