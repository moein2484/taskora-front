"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "./api";

export const useApi = (path, query, options) =>
  useQuery({
    queryKey: [path, query ?? {}],
    queryFn: () => api.get(path, query),
    placeholderData: query ? keepPreviousData : undefined,
    ...options,
  });

export const useMe = () => {
  const result = useApi("/auth/me");
  return { ...result, me: result.data?.user };
};

// Data is relational (a status change moves dashboard, project and user numbers),
// so every successful write refreshes whatever is on screen.
export const useAction = (action, { onSuccess, success } = {}) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: async (data, variables) => {
      toast.success(success ?? data?.message ?? "انجام شد");
      onSuccess?.(data, variables);
      await client.invalidateQueries();
    },
    onError: (error) => {
      if (!Object.keys(error.fields ?? {}).length) toast.error(error.message);
    },
  });
};

export const useUrlState = () => {
  const params = useSearchParams();

  const set = useCallback(
    (patch) => {
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === null || value === "") next.delete(key);
        else next.set(key, value);
      }
      const search = next.toString();
      // Next.js syncs this with useSearchParams. Unlike router.replace it is immediate,
      // so two quick changes never overwrite each other.
      window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
    },
    []
  );

  return { get: (key) => params.get(key) ?? "", set };
};

export const useDebounced = (value, onChange, delay = 350) => {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (text === value) return undefined;
    const timer = setTimeout(() => onChange(text), delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return [text, setText];
};
