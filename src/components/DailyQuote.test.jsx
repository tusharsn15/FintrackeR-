import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DailyQuote } from "./DailyQuote";

describe("DailyQuote REST API", () => {
  it("shows loading state and renders quote on success", async () => {
    let resolveFetch;
    globalThis.fetch = vi.fn(
      () => new Promise((resolve) => { resolveFetch = resolve; })
    );

    render(<DailyQuote />);
    expect(screen.getByRole("status")).toHaveTextContent(/loading quote/i);

    resolveFetch({
      ok: true,
      json: async () => ({ quote: "Save a little every day.", author: "FinTrack" }),
    });

    expect(await screen.findByText(/save a little every day/i)).toBeInTheDocument();
    expect(screen.getByText(/FinTrack/)).toBeInTheDocument();
  });

  it("shows empty state when API returns no quote", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });

    render(<DailyQuote />);
    expect(await screen.findByText(/no quote available/i)).toBeInTheDocument();
  });

  it("shows error state and retries when fetch fails", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ quote: "Stay consistent.", author: "Anon" }),
      });

    render(<DailyQuote />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/HTTP 500/i);

    await user.click(screen.getByRole("button", { name: /retry/i }));
    expect(await screen.findByText(/stay consistent/i)).toBeInTheDocument();
  });
});
