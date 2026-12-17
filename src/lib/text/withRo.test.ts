import { describe, expect, it } from "vitest";
import { withRo } from "./withRo";

describe("withRo", () => {
  it.each([
    ["두부", "두부로"],
    ["표고버섯", "표고버섯으로"],
    ["마늘", "마늘로"],
    ["MSG", "MSG(으)로"],
    ["", "(으)로"],
  ])("%s → %s", (word, expected) => {
    expect(withRo(word)).toBe(expected);
  });
});
