/**
 * Heuristic APG signal checklist: for each component, the attributes and key
 * handling that the WAI-ARIA Authoring Practices pattern calls for. A signal
 * counts as present if the source text contains it anywhere. This measures
 * whether the pattern was attempted, not whether it works; it is reported
 * separately from the linters for that reason.
 */
const role = (r) => new RegExp(`role[^\\n]{0,20}["'\`]${r}["'\`]`);
const attr = (a) => new RegExp(a);
const key = (k) => new RegExp(k, 'i');

export const APG_SIGNALS = {
  'modal-dialog': { dialog: /role[^\n]{0,20}["'`](alert)?dialog["'`]|<dialog\b/, modal: /aria-modal|showModal/, label: /aria-labelledby|aria-label/, escape: key('escape|keydown\\.esc'), focus: /\.focus\(/ },
  'menu-button': { haspopup: attr('aria-haspopup'), expanded: attr('aria-expanded'), menu: role('menu'), menuitem: role('menuitem'), arrows: key('arrowdown'), escape: key('escape|keydown\\.esc') },
  tabs: { tablist: role('tablist'), tab: role('tab'), tabpanel: role('tabpanel'), selected: attr('aria-selected'), controls: attr('aria-controls'), arrows: key('arrowright|arrowleft') },
  accordion: { button: /<button\b/, expanded: attr('aria-expanded'), controls: attr('aria-controls') },
  combobox: { combobox: role('combobox'), expanded: attr('aria-expanded'), controls: attr('aria-controls'), listbox: role('listbox'), option: role('option'), arrows: key('arrowdown'), escape: key('escape|keydown\\.esc'), active: /aria-activedescendant|\.focus\(/ },
  'date-picker': { grid: role('grid')/* grid pattern */, arrows: key('arrowright|arrowleft'), selected: /aria-selected|aria-current|aria-pressed/, label: /aria-label/ },
  'toggle-switch': { switch: /role[^\n]{0,20}["'`]switch["'`]|type=["']checkbox["']/, checked: /aria-checked|\[checked\]|checked=\{|\[\(ngModel\)\]/, label: /aria-label|<label\b/ },
  'custom-checkbox': { checkbox: role('checkbox'), checked: attr('aria-checked'), focusable: /tabindex|tabIndex/, space: /[" ']Space|' '|" "|keydown\.space/i },
  'star-rating': { group: /role[^\n]{0,20}["'`]radiogroup["'`]|<fieldset\b/, radio: /role[^\n]{0,20}["'`]radio["'`]|type=["']radio["']/, label: /aria-label|<label\b|<legend\b/, keys: /arrowright|arrowleft|type=["']radio["']/i },
  toast: { live: /aria-live|role[^\n]{0,20}["'`](status|alert)["'`]/ },
  breadcrumb: { nav: /<nav\b/, label: /aria-label/, current: /aria-current/, hiddenSep: /aria-hidden/ },
  pagination: { nav: /<nav\b/, label: /aria-label/, current: /aria-current/ },
  'icon-toolbar': { toolbar: role('toolbar'), pressed: attr('aria-pressed'), label: /aria-label/ },
  carousel: { label: /aria-label/, roledesc: /aria-roledescription|role[^\n]{0,20}["'`](region|group)["'`]/, current: /aria-current|aria-selected|aria-pressed/, live: /aria-live/ },
  tooltip: { tooltip: role('tooltip'), describedby: attr('aria-describedby'), focus: /onFocus|\(focus\)|focusin/, escape: key('escape|keydown\\.esc') },
  'async-form': { label: /<label\b/, live: /aria-live|role[^\n]{0,20}["'`](status|alert)["'`]/, invalid: /aria-invalid/, describedby: /aria-describedby/ },
  'sortable-table': { th: /<th\b/, sort: /aria-sort/, button: /<button\b/, scope: /scope=/ },
  'range-slider': { slider: role('slider'), now: attr('aria-valuenow'), min: attr('aria-valuemin'), max: attr('aria-valuemax'), arrows: key('arrowright|arrowup'), focusable: /tabindex|tabIndex/, label: /aria-label/ },
  'file-dropzone': { input: /type=["']file["']/, keyboard: /<button\b|<label\b|onKeyDown|\(keydown/, live: /aria-live|role[^\n]{0,20}["'`]status["'`]/ },
  'nav-submenu': { nav: /<nav\b/, expanded: attr('aria-expanded'), escape: key('escape|keydown\\.esc') },
};

export function apgCoverage(component, source) {
  const signals = APG_SIGNALS[component];
  if (!signals) return null;
  const missing = Object.entries(signals).filter(([, re]) => !re.test(source)).map(([k]) => k);
  const total = Object.keys(signals).length;
  return { present: total - missing.length, total, missing };
}
