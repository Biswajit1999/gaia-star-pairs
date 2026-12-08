# Retained Gaia pair influence audit — 2026-12-08

AI-assisted analysis; draft, not an independent confirmation or new calibration. Parent c10d1ad8cec8a7e31c031bbfc7ab193d1198fca9; input blob 9e98e306e7df344be3ce477988f0d36c9b4dbe9b. Catalogue J/ApJ/934/148/tablea1 (2023 erratum), matched to Gaia DR3 astrometry in prior work. No inputs altered.

Run `node scripts/gaia_pair_influence.mjs` on the pinned checkout. The exact numerical functions and ten synthetic assertions were executed in a JavaScript isolate against the fetched retained table. Node-specific CLI and checksum guard have not been executed in that environment.

```json
{
  "parallax": {
    "n": 30,
    "rms": 1.255138491579829,
    "loo_min": 1.1511857301591062,
    "loo_max": 1.2764472195551975,
    "largest_share": 0.1868245821509531,
    "largest_pair": "WB0026",
    "dominant": false
  },
  "proper_motion": {
    "n": 30,
    "rms": 11.084186614059313,
    "loo_min": 4.294912870204182,
    "loo_max": 11.273376421082725,
    "largest_share": 0.8548631139680284,
    "largest_pair": "WB0010",
    "dominant": true
  }
}
```

WB0010 is influential, not necessarily erroneous; retain it in the primary sample. Its omission is a sensitivity calculation only. Investigate source identifiers, epoch-dependent astrometry, geometry and covariance before interpreting the residual. No inference on the full catalogue or Gaia uncertainty scale is justified by this selected sample.

Literature: El-Badry et al. (2021), MNRAS 506 2269, https://arxiv.org/abs/2101.05282; Heintz et al. (2022), ApJ 934 148, corrected 2023 ApJ 952 92, https://cdsarc.cds.unistra.fr/viz-bin/cat/J/ApJ/934/148. Search terms and assumptions in script.
