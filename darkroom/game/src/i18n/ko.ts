// The Korean language file. Each part in ko/ is a JSON object: the English as it shows on screen -> the Korean.
// Numbers in a key are written # (any number fits); the Korean puts them back with # (in order) or {1}, {2}.
// A * in a key matches any text (a name, a place), which is looked up again on its own. See lang.ts.
// Translation rules and fixed words: docs/Korean glossary (project files darkroom/korean/).
const parts = import.meta.glob<Record<string, string>>('./ko/*.json', { eager: true, import: 'default' });
export const KO: Record<string, string> = Object.assign({}, ...Object.keys(parts).sort().map((k) => parts[k]!));
