import { describe, expect, it } from "vitest";
import { buildSideTocItems, findActiveIndex } from "./sideToc";

describe("buildSideTocItems", () => {
  it("h2 と h3 だけを文書順に並べる", () => {
    const items = buildSideTocItems([
      { depth: 1, slug: "t", text: "タイトル" },
      { depth: 2, slug: "a", text: "a" },
      { depth: 3, slug: "a-1", text: "a-1" },
      { depth: 4, slug: "a-1-x", text: "a-1-x" },
      { depth: 2, slug: "b", text: "b" },
    ]);
    expect(items).toEqual([
      { id: "a", text: "a", level: 2 },
      { id: "a-1", text: "a-1", level: 3 },
      { id: "b", text: "b", level: 2 },
    ]);
  });

  it("見出しが無ければ空配列を返す", () => {
    expect(buildSideTocItems([])).toEqual([]);
    expect(buildSideTocItems([{ depth: 4, slug: "x", text: "x" }])).toEqual([]);
  });

  it("入力の配列を書き換えない", () => {
    const headings = [{ depth: 2, slug: "a", text: "a" }];
    const snapshot = structuredClone(headings);
    buildSideTocItems(headings);
    expect(headings).toEqual(snapshot);
  });
});

describe("findActiveIndex", () => {
  it("基準線を通過した最後の見出しを返す", () => {
    expect(findActiveIndex([-500, -100, 300], 80)).toBe(1);
  });

  it("基準線ちょうどの見出しは通過済みとみなす", () => {
    expect(findActiveIndex([-100, 80, 300], 80)).toBe(1);
  });

  it("どれも通過していなければ -1", () => {
    expect(findActiveIndex([200, 600], 80)).toBe(-1);
  });

  it("すべて通過していれば最後の見出し", () => {
    expect(findActiveIndex([-900, -500, -10], 80)).toBe(2);
  });

  it("見出しが無ければ -1", () => {
    expect(findActiveIndex([], 80)).toBe(-1);
    expect(findActiveIndex([], 80, true)).toBe(-1);
  });

  it("ページ末尾まで来たら、基準線に届かない最後の見出しを現在位置にする", () => {
    expect(findActiveIndex([-500, 200, 500], 80, true)).toBe(2);
  });

  it("ページ末尾でなければ基準線で判定する", () => {
    expect(findActiveIndex([-500, 200, 500], 80, false)).toBe(0);
  });
});
