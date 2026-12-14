/*
 * Pictogrammes vectoriels de HistoSwip (viewBox 0 0 64 64).
 * Trait = currentColor ; les éléments .a prennent la couleur d'accent.
 */
const ICONS = {
  biface: '<path d="M32 6 C44 18 48 34 42 50 C38 58 26 58 22 50 C16 34 20 18 32 6Z"/><path class="a" d="M32 18 L28 30 L34 38 L30 48"/>',
  torch: '<path d="M26 30 L38 30 L35 58 L29 58Z"/><path class="a" d="M32 26 C24 20 28 12 32 6 C34 12 40 14 38 22 C37 25 35 26 32 26Z"/>',
  bison: '<path d="M10 40 C10 28 20 22 30 22 C38 22 44 18 50 22 C56 26 56 34 52 38 L52 48 M44 40 L44 48 M18 42 L18 50 M26 42 L26 50 M10 40 C14 44 40 44 52 38"/><path class="a" d="M50 22 C52 18 56 18 58 20"/>',
  menhir: '<path d="M14 54 C12 40 14 24 20 14 C24 24 26 40 24 54"/><path d="M30 54 C28 42 30 30 35 22 C39 30 41 42 40 54"/><path d="M46 54 C45 44 46 36 50 30 C53 36 54 44 53 54"/><path class="a" d="M6 56 L58 56"/>',
  shield: '<circle cx="32" cy="32" r="22"/><circle class="a" cx="32" cy="32" r="7"/><path d="M32 10 L32 25 M32 39 L32 54"/>',
  column: '<path d="M14 54 L50 54 M18 48 L46 48 M16 14 L48 14 M20 20 L44 20 M24 20 L24 48 M32 20 L32 48 M40 20 L40 48"/><path class="a" d="M12 14 L32 6 L52 14"/>',
  person: '<circle cx="32" cy="22" r="10"/><path d="M14 56 C14 40 22 34 32 34 C42 34 50 40 50 56"/><path class="a" d="M24 56 L40 56"/>',
  crown: '<path d="M12 46 L10 20 L22 32 L32 14 L42 32 L54 20 L52 46Z"/><path class="a" d="M12 52 L52 52"/><circle class="a" cx="32" cy="36" r="3"/>',
  sword: '<path d="M32 6 L36 12 L36 42 L28 42 L28 12Z"/><path class="a" d="M20 42 L44 42 M32 42 L32 54"/><circle cx="32" cy="57" r="3"/>',
  tower: '<path d="M18 56 L18 22 L46 22 L46 56 M14 22 L14 14 L20 14 L20 18 L26 18 L26 14 L32 14 L32 18 L38 18 L38 14 L44 14 L44 18 L50 18 L50 22"/><path class="a" d="M28 56 L28 44 C28 40 36 40 36 44 L36 56"/><path d="M30 30 L34 30"/>',
  banner: '<path d="M16 58 L16 6"/><path class="a" d="M16 8 L48 12 L40 22 L48 32 L16 30"/>',
  skull: '<path d="M18 40 C10 32 12 12 32 10 C52 12 54 32 46 40 L44 50 L20 50Z"/><circle class="a" cx="25" cy="30" r="4"/><circle class="a" cx="39" cy="30" r="4"/><path d="M28 50 L28 44 M36 50 L36 44"/>',
  quill: '<path d="M14 54 C22 34 34 16 54 8 C50 26 38 42 20 48"/><path class="a" d="M14 54 L30 34"/><path d="M10 58 L18 58"/>',
  scroll: '<path d="M18 12 L46 12 C50 12 50 20 46 20 L46 50 C46 54 42 56 38 56 L14 56 C18 56 20 52 20 50 L20 20 C14 20 14 12 18 12Z"/><path class="a" d="M26 28 L40 28 M26 36 L40 36 M26 44 L34 44"/>',
  bell: '<path d="M18 46 C20 40 20 34 20 28 C20 18 26 12 32 12 C38 12 44 18 44 28 C44 34 44 40 46 46Z"/><path d="M14 46 L50 46 M32 6 L32 12"/><circle class="a" cx="32" cy="52" r="4"/>',
  dagger: '<path d="M32 6 L36 34 L28 34Z"/><path class="a" d="M22 34 L42 34"/><path d="M30 34 L30 52 L34 52 L34 34"/><circle cx="32" cy="56" r="2"/>',
  sun: '<circle class="a" cx="32" cy="32" r="11"/><path d="M32 6 L32 14 M32 50 L32 58 M6 32 L14 32 M50 32 L58 32 M13 13 L19 19 M45 45 L51 51 M51 13 L45 19 M19 45 L13 51"/>',
  palace: '<path d="M6 54 L58 54 M10 54 L10 30 L54 30 L54 54 M6 30 L32 16 L58 30"/><path class="a" d="M28 54 L28 42 L36 42 L36 54"/><path d="M16 36 L16 44 M22 36 L22 44 M42 36 L42 44 M48 36 L48 44"/>',
  cockade: '<circle cx="32" cy="28" r="18"/><circle class="a" cx="32" cy="28" r="11"/><circle cx="32" cy="28" r="4"/><path d="M24 44 L20 58 L28 52 M40 44 L44 58 L36 52"/>',
  bicorne: '<path d="M6 40 C14 22 24 18 32 18 C40 18 50 22 58 40 C46 34 18 34 6 40Z"/><circle class="a" cx="40" cy="28" r="4"/><path d="M14 44 L50 44"/>',
  island: '<path d="M8 46 C18 40 46 40 56 46"/><path d="M6 54 C14 50 20 58 28 54 C36 50 42 58 50 54 C54 52 56 52 58 54"/><path class="a" d="M30 42 L32 18 M32 18 C26 14 20 16 16 20 M32 18 C38 12 44 14 48 18 M32 18 C34 12 30 8 26 8"/>',
  school: '<path d="M8 28 L32 14 L56 28 M12 28 L12 54 L52 54 L52 28"/><path class="a" d="M26 54 L26 40 L38 40 L38 54"/><circle cx="32" cy="28" r="4"/>',
  chain: '<rect x="8" y="24" width="22" height="16" rx="8"/><rect x="34" y="24" width="22" height="16" rx="8"/><path class="a" d="M26 32 L38 32"/><path d="M8 14 L14 20 M56 50 L50 44"/>',
  scale: '<path d="M32 10 L32 54 M20 54 L44 54 M12 18 L52 18"/><path class="a" d="M12 18 L6 34 C8 38 16 38 18 34 Z M52 18 L46 34 C48 38 56 38 58 34 Z"/>',
  helmet: '<path d="M10 42 C10 24 20 16 32 16 C44 16 54 24 54 42"/><path d="M4 44 C20 40 44 40 60 44"/><path class="a" d="M32 16 L32 8 M28 28 L36 28"/>',
  train: '<rect x="10" y="16" width="44" height="28" rx="4"/><path class="a" d="M16 24 L26 24 L26 32 L16 32Z M38 24 L48 24 L48 32 L38 32Z"/><circle cx="20" cy="50" r="4"/><circle cx="44" cy="50" r="4"/><path d="M4 56 L60 56"/>',
  radio: '<rect x="22" y="6" width="20" height="30" rx="10"/><path d="M14 30 C14 42 22 48 32 48 C42 48 50 42 50 30 M32 48 L32 58 M22 58 L42 58"/><path class="a" d="M26 16 L38 16 M26 22 L38 22"/>',
  boat: '<path d="M6 40 L58 40 L50 52 L14 52Z"/><path d="M20 40 L20 28 L36 28 L36 40"/><path class="a" d="M4 58 C12 54 18 60 26 58 C34 54 40 60 48 58 C52 56 56 56 60 58"/><path d="M42 40 L42 20"/>',
  ballot: '<path d="M10 30 L54 30 L54 56 L10 56Z"/><path class="a" d="M24 30 L24 10 L44 10 L44 30"/><path d="M20 30 L44 30 M28 18 L40 18"/>',
  book: '<path d="M32 16 C24 10 14 10 8 12 L8 50 C14 48 24 48 32 54 C40 48 50 48 56 50 L56 12 C50 10 40 10 32 16Z M32 16 L32 54"/><path class="a" d="M14 22 C18 21 22 21 26 23 M38 23 C42 21 46 21 50 22 M14 30 C18 29 22 29 26 31"/>',
  coin: '<circle cx="32" cy="32" r="24"/><path class="a" d="M40 22 C36 18 26 18 24 28 L24 36 C26 46 36 46 40 42 M18 29 L34 29 M18 35 L34 35"/>',
};

function icon(name, cls = "") {
  const body = ICONS[name] || ICONS.scroll;
  return `<svg class="ico ${cls}" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
