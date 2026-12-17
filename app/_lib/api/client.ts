"use client";

/**
 * Browser helpers for `/api/v1`: `apiFetch` (JSON in, JSON out, `Problem` bodies thrown as `ApiClientError`),
 * and `useApi`, which loads a resource and stays in sync with other components through window events
 * (adding to the cart updates the header badge and the cart page without a reload).
 */
import { useCallback, useEffect, useState } from "react";
import { API_BASE, CART_EVENT, WISHLIST_EVENT, type ProblemDto } from "./types";

export { CART_EVENT, WISHLIST_EVENT };

export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    readonly problem: Partial<ProblemDto>,
  ) {
    super(problem.detail ?? problem.title ?? `Request failed (${status})`);
  }
  get title() {
    return this.problem.title ?? "Something went wrong";
  }
}

export async function apiFetch<T>(path: string, init: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_BASE + path, {
      method: init.method ?? "GET",
      headers: { Accept: "application/json", ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}) },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: init.signal,
      credentials: "same-origin",
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiClientError(0, { title: "Can't reach the store", detail: "Check your connection and try again." });
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiClientError(res.status, (body ?? {}) as Partial<ProblemDto>);
  return body as T;
}

/** Tells every `useApi(…, event)` that the resource changed; pass the new value to skip a refetch. */
export function emit<T>(event: string, value?: T) {
  window.dispatchEvent(new CustomEvent(event, { detail: value }));
}

/**
 * Loads `GET {path}` on mount. With `event`, it also takes new values from `emit(event, value)` (or refetches
 * when no value is sent). `setData` lets a component apply a write's response directly.
 */
export function useApi<T>(path: string, event?: string) {
  const [state, setState] = useState<{ data?: T; error?: ApiClientError }>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    apiFetch<T>(path, { signal: ctrl.signal })
      .then((data) => setState({ data }))
      .catch((error) => {
        if (!ctrl.signal.aborted) setState((s) => ({ data: s.data, error: error instanceof ApiClientError ? error : new ApiClientError(0, {}) }));
      });
    return () => ctrl.abort();
  }, [path, version]);

  useEffect(() => {
    if (!event) return;
    const onEvent = (e: Event) => {
      const value = (e as CustomEvent<T | undefined>).detail;
      if (value === undefined) setVersion((v) => v + 1);
      else setState({ data: value });
    };
    window.addEventListener(event, onEvent);
    return () => window.removeEventListener(event, onEvent);
  }, [event]);

  const setData = useCallback((data: T) => setState({ data }), []);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: state.data, error: state.error, loading: state.data === undefined && !state.error, setData, reload };
}
