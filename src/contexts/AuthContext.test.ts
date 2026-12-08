// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";

const createClient = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/client", () => ({ createClient }));
vi.mock("@/lib/supabase/config", () => ({ getSupabaseConfig: () => null }));

import { AuthProvider, useAuth } from "./AuthContext";

const wrapper = ({ children }: { children: ReactNode }) => createElement(AuthProvider, null, children);

describe("AuthProvider without the Supabase settings", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("runs signed out instead of throwing, and sign-out does nothing", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoadingAuth).toBe(false));
    expect(result.current.user).toBeNull();
    await act(() => result.current.signOut());
    expect(createClient).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining("NEXT_PUBLIC_SUPABASE_URL"));
  });
});
