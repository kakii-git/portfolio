/** Astro の render() が返す見出し（MarkdownHeading）のうち、ここで使う項目だけ。 */
export interface HeadingInput {
  readonly depth: number;
  readonly slug: string;
  readonly text: string;
}

export type SideTocLevel = 2 | 3;

export interface SideTocItem {
  readonly id: string;
  readonly text: string;
  readonly level: SideTocLevel;
}

const isSideTocLevel = (depth: number): depth is SideTocLevel => depth === 2 || depth === 3;

/**
 * サイド目次に載せる見出しを文書順に取り出す。
 * h1 は記事タイトルと役割が重なり、h4 以下は細かすぎて一覧の見通しを悪くするので h2/h3 に絞る。
 */
export const buildSideTocItems = (headings: readonly HeadingInput[]): SideTocItem[] =>
  headings.flatMap((h) =>
    isSideTocLevel(h.depth) ? [{ id: h.slug, text: h.text, level: h.depth }] : [],
  );

/**
 * 現在位置の見出しの添字を返す。
 * tops は各見出しのビューポート上端からの位置（getBoundingClientRect().top）を文書順に並べたもの。
 * 基準線を通過した最後の見出しを現在位置とする。IntersectionObserver の「交差したら切り替え」だと
 * 長いセクションの途中で上にスクロールしたときに切り替わらないため、位置から毎回求め直す。
 * 末尾のセクションが短いと、ページの最後までスクロールしても見出しが基準線に届かない。
 * そのため atBottom（これ以上スクロールできない）のときは最後の見出しを現在位置にする。
 */
export const findActiveIndex = (
  tops: readonly number[],
  threshold: number,
  atBottom = false,
): number => (atBottom ? tops.length - 1 : tops.findLastIndex((top) => top <= threshold));
