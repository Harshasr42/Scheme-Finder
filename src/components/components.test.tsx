// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fixture } from "../../shared/testFixtures";
import { NumberField } from "./NumberField";
import { ThemeToggle } from "./ThemeToggle";
import { DeadlineBadge, SourceBadge } from "./TrustBadges";
import { VerdictBadge } from "./VerdictBadge";
import { Toggle } from "./ui/Toggle";
import { YesNo } from "./ui/YesNo";
import type { ThemePref } from "../lib/theme";

describe("VerdictBadge", () => {
  it("never says 'Likely eligible' for an unverified result", () => {
    render(<VerdictBadge verdict="likely_eligible" verified={false} />);
    expect(screen.getByText("Possibly eligible (unverified)")).toBeInTheDocument();
    expect(screen.queryByText("Likely eligible")).not.toBeInTheDocument();
  });

  it("says 'Likely eligible' only for a verified record", () => {
    render(<VerdictBadge verdict="likely_eligible" verified />);
    expect(screen.getByText("Likely eligible")).toBeInTheDocument();
  });
});

describe("NumberField", () => {
  it("shows an error and reports null for an out-of-range value, then the number once valid", async () => {
    const onChange = vi.fn();
    render(
      <NumberField label="Age" value={null} onChange={onChange} min={1} max={120} integer errorText="Enter your age in whole years." />,
    );
    const input = screen.getByLabelText("Age");

    await userEvent.type(input, "200");
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter your age in whole years.");

    await userEvent.clear(input);
    await userEvent.type(input, "19");
    expect(onChange).toHaveBeenLastCalledWith(19);
    expect(input).toHaveAttribute("aria-invalid", "false");
  });

  it("treats 0 as a real answer, unlike a blank field", async () => {
    const onChange = vi.fn();
    render(<NumberField label="Income" value={null} onChange={onChange} min={0} max={100} errorText="err" />);
    await userEvent.type(screen.getByLabelText("Income"), "0");
    expect(onChange).toHaveBeenLastCalledWith(0);
  });
});

describe("Toggle and YesNo", () => {
  it("Toggle is a switch that reports its state", async () => {
    function Harness() {
      const [on, setOn] = useState(false);
      return <Toggle label="I'm a student" checked={on} onChange={setOn} />;
    }
    render(<Harness />);
    const sw = screen.getByRole("switch", { name: "I'm a student" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    await userEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
  });

  it("YesNo keeps 'not answered' distinct from No, and pressing the answer again clears it", async () => {
    function Harness() {
      const [value, setValue] = useState<boolean | null>(null);
      return (
        <>
          <span id="q">Do you live in a hostel?</span>
          <YesNo value={value} onChange={setValue} labelledBy="q" />
          <output>{String(value)}</output>
        </>
      );
    }
    render(<Harness />);
    const yes = screen.getByRole("button", { name: "Yes" });
    expect(screen.getByText("null")).toBeInTheDocument();
    await userEvent.click(yes);
    expect(yes).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("true")).toBeInTheDocument();
    await userEvent.click(yes);
    expect(screen.getByText("null")).toBeInTheDocument();
  });
});

describe("ThemeToggle", () => {
  it("steps device → light → dark → device and names the next step", async () => {
    function Harness() {
      const [pref, setPref] = useState<ThemePref>("system");
      return <ThemeToggle pref={pref} onChange={setPref} />;
    }
    render(<Harness />);
    const names = [];
    for (let i = 0; i < 3; i++) {
      const button = screen.getByRole("button", { name: /^Theme:/ });
      names.push(button.getAttribute("aria-label"));
      await userEvent.click(button);
    }
    expect(names).toEqual([
      "Theme: same as device. Switch to light",
      "Theme: light. Switch to dark",
      "Theme: dark. Switch to same as device",
    ]);
  });
});

describe("Trust badges", () => {
  it("links the source and shows its verified date", () => {
    render(<SourceBadge record={fixture} />);
    expect(screen.getByRole("link", { name: "NSP" })).toHaveAttribute("href", fixture.source_url);
    expect(screen.getByText(/last verified 29 Nov 2026/)).toBeInTheDocument();
  });

  it("says the deadline is not verified when no portal check date is recorded", () => {
    render(<DeadlineBadge record={fixture} />);
    expect(screen.getByText("Deadline not verified")).toBeInTheDocument();
  });
});
