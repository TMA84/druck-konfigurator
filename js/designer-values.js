'use strict';
/* Druckwerte aus der 3MF des Designers (2026-12-06): nur, was er bewusst geändert hat. Bambu Studio und OrcaSlicer führen
   das in project_settings.config unter different_settings_to_system[0] (Prozess); dazu kommen die Objekt-Einstellungen aus
   model_settings.config (je Objekt immer bewusst gesetzt). Übernommen werden nur Werte, die zum Modell gehören – Schicht-
   höhe, Wände, Schalen, Füllung, Naht, Stützen, Brim, Bügeln, Oberflächenmuster. Drucker- und Filamentwerte (Temperatur,
   Tempo, Beschleunigung, Lüfter, Fluss, PA, Rückzug, Linienbreiten) gehören zum Bambu-Drucker des Designers und bleiben
   beim Werkzeug. Rang in compute() (js/engine.js): deine Anpassung > Designer > dein Standard > Vorschlag. */

// weitere Orca-Einstellungen (js/orca-extra.js, Anpassung „x:…“), die zum Modell gehören
const DESIGNER_EXTRA = new Set(['support_type', 'support_style', 'support_threshold_angle', 'support_remove_small_overhang',
  'support_on_build_plate_only', 'support_top_z_distance', 'support_object_xy_distance', 'support_interface_top_layers',
  'support_base_pattern', 'tree_support_branch_diameter', 'wall_generator', 'wall_sequence', 'precise_outer_wall',
  'xy_hole_compensation', 'xy_contour_compensation', 'ironing_type', 'top_surface_pattern', 'bottom_surface_pattern',
  'only_one_wall_top', 'raft_layers']);
// Werte, die in Orca für die ganze Platte gelten – aus einer Objekt-Einstellung nicht übernehmen
const DESIGNER_PLATE_ONLY = new Set(['layer_height']);

const dvFirst = v => (Array.isArray(v) ? v[0] : v);
const dvNum = v => { const n = parseFloat(String(dvFirst(v)).replace('%', '')); return isFinite(n) ? n : null; };
const dvInRange = (n, lo, hi) => n != null && n >= lo && n <= hi;
const dvKeyOf = (obj, val) => Object.keys(obj).find(k => obj[k] === val);
// Brim-Breite des Designers → nächste Stufe der Auswahl (js/overrides-ui.js OV_BRIMS)
function dvBrimWidth(w) {
  const steps = [3, 5, 8, 10], n = dvNum(w);
  if (n == null) return '5 mm';
  return steps.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a)) + ' mm';
}

/* Ein Orca-Wert → Anpassungen des Werkzeugs ({Schlüssel: Wert}); leer, wenn er nicht passt oder nicht übernommen wird.
   s: alle Werte (für brim_type braucht es brim_width) */
function designerConvert(key, v, s) {
  const n = dvNum(v), x = String(dvFirst(v));
  switch (key) {
    case 'layer_height': return dvInRange(n, 0.04, 0.6) ? { layer: n } : {};
    case 'wall_loops': return dvInRange(n, 1, 12) ? { w: Math.round(n) } : {};
    case 'top_shell_layers': return dvInRange(n, 0, 30) ? { t: Math.round(n) } : {};
    case 'bottom_shell_layers': return dvInRange(n, 0, 30) ? { b: Math.round(n) } : {};
    case 'sparse_infill_density': return dvInRange(n, 0, 100) ? { inf: n } : {};
    case 'sparse_infill_pattern': { const p = typeof INFILL_PATTERNS !== 'undefined' && dvKeyOf(INFILL_PATTERNS, x); return p ? { pattern: p } : {}; }
    case 'seam_position': { const p = typeof SEAM_ORCA !== 'undefined' && dvKeyOf(SEAM_ORCA, x); return p ? { seam: p } : {}; }
    case 'enable_support': return x === '1' || x === '0' ? { support: x === '1' ? 'on' : 'off' } : {};
    case 'support_critical_regions_only': return x === '1' || x === '0' ? { critical: x === '1' ? 'on' : 'off' } : {};
    case 'brim_type': case 'brim_width': {
      const type = String(dvFirst(s.brim_type ?? 'auto_brim'));
      if (type === 'no_brim') return { brim: 'Nicht nötig' };
      if (type === 'outer_only' || type === 'outer_and_inner') return { brim: dvBrimWidth(s.brim_width), brim_kind: 'outer' };
      if (type === 'brim_ears') return { brim: dvBrimWidth(s.brim_width), brim_kind: 'ears' };
      return {};   // auto_brim: das Werkzeug entscheidet
    }
  }
  if (!DESIGNER_EXTRA.has(key) || typeof ORCA_EXTRA_BY_KEY === 'undefined' || !ORCA_EXTRA_BY_KEY[key]) return {};
  const f = ORCA_EXTRA_BY_KEY[key];
  if (Array.isArray(f[6])) return f[6].some(o => o[0] === x) ? { ['x:' + key]: x } : {};
  return dvInRange(n, f[4], f[5]) ? { ['x:' + key]: n } : {};
}

// Schlüssel, die der Designer im Prozess bewusst geändert hat
function designerChangedKeys(settings) {
  const d = settings && settings.different_settings_to_system;
  const first = Array.isArray(d) ? d[0] : typeof d === 'string' ? d : '';
  return new Set(String(first || '').split(';').map(k => k.trim()).filter(Boolean));
}

/* Anpassungen aus der 3MF des Designers für ein Teil: bewusst geänderte Prozesswerte des Projekts, darüber die
   Objekt-Einstellungen des Teils (p.dSettings, js/import.js). null ohne Designer-3MF. */
function designerValues(p) {
  if (typeof project === 'undefined' || !project || !project.threemf) return null;
  const s = project.threemf.settings || {}, out = {};
  for (const k of designerChangedKeys(s)) if (k in s) Object.assign(out, designerConvert(k, s[k], s));
  const own = (p && p.dSettings) || {};
  for (const k of Object.keys(own)) if (!DESIGNER_PLATE_ONLY.has(k)) Object.assign(out, designerConvert(k, own[k], { ...s, ...own }));
  return out;
}
