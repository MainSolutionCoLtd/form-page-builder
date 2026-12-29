import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ValuesPerRecordDemo } from "../dev/valuesDemo";

describe("values-per-record demo", () => {
  it("lists every customer with option labels instead of codes", async () => {
    render(<ValuesPerRecordDemo theme={undefined} uiLang="en" />);
    const table = await screen.findByRole("table");
    expect(within(table).getByText("Business member")).toBeInTheDocument();
    expect(within(table).getByText("Network order")).toBeInTheDocument();
    expect(within(table).getByText("10000")).toBeInTheDocument();
    expect(within(table).queryByText("network")).not.toBeInTheDocument();
  });

  it("switches customer and shows only values as the stored shape", async () => {
    const user = userEvent.setup();
    render(<ValuesPerRecordDemo theme={undefined} uiLang="en" />);
    await user.click(screen.getByRole("button", { name: "B Co." }));
    expect(await screen.findByText(/"kind": "network"/)).toBeInTheDocument();
  });
});
