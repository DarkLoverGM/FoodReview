// Deep-merges a partial translation over base data. Arrays merge by index (so a translation
// lists items in the same order as the base, giving only the text fields), objects merge by key,
// and anything else is replaced. `undefined` / missing entries keep the base value.

export type DeepPartial<T> = T extends (infer U)[]
  ? (DeepPartial<U> | undefined)[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function deepMerge<T>(base: T, override: DeepPartial<T> | undefined): T {
  if (override === undefined) return base;
  if (Array.isArray(base) && Array.isArray(override)) {
    return base.map((item, i) => deepMerge(item, override[i])) as T;
  }
  if (isObject(base) && isObject(override)) {
    const out: Record<string, unknown> = { ...base };
    for (const [k, v] of Object.entries(override))
      out[k] = deepMerge(base[k], v as never);
    return out as T;
  }
  return override as T;
}
