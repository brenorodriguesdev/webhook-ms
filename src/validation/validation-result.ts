// # src/validation/validation-result.ts
export type ValidationOk<T> = { readonly ok: true; readonly value: T };
export type ValidationErr = { readonly ok: false; readonly errors: readonly string[] };
export type ValidationResult<T> = ValidationOk<T> | ValidationErr;
