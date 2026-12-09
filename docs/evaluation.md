# AI Engine Evaluation

All runs below were executed locally with `scripts/ai-eval.ts` using `gemini-3.1-flash-lite` (when `gemini-3.5-flash-lite` returned transient `503 UNAVAILABLE` on multi-page PDFs) and `unpdf` quote verification. Only observed numbers are recorded.

## Test corpus

1. **NLP**: *Attention Is All You Need* (Vaswani et al., 2017; arXiv `1706.03762`, 15 pages)
2. **Computer Vision**: *Deep Residual Learning for Image Recognition* (He et al., 2015; arXiv `1512.03385`, 12 pages)
3. **Non-CS (Biomedical Optics / Microscopy, CC-BY 4.0)**: *Automated calibration and control for polarization-resolved second harmonic generation on commercial microscopes* (PLOS ONE `10.1371/journal.pone.0195027`, 13 pages)

---

## `summary-v1` (baseline)

| Paper | Field | Depth | `'paper'` points | Quotes verified | `'ai'` points |
|---|---|---|---:|---:|---:|
| `1706.03762` | NLP | `skim` | 7 | 7 / 7 | 0 |
| `1706.03762` | NLP | `understand` | 14 | 12 / 14 | 1 |
| `1706.03762` | NLP | `reproduce` | 14 | 12 / 14 | 0 |
| `1512.03385` | Computer Vision | `skim` | 7 | 7 / 7 | 0 |
| `1512.03385` | Computer Vision | `understand` | 10 | 8 / 10 | 1 |
| `1512.03385` | Computer Vision | `reproduce` | 14 | 12 / 14 | 0 |
| `plos-pone-0195027` | Non-CS (PLOS ONE) | `skim` | 7 | 7 / 7 | 0 |
| `plos-pone-0195027` | Non-CS (PLOS ONE) | `understand` | 12 | 11 / 12 | 1 |
| `plos-pone-0195027` | Non-CS (PLOS ONE) | `reproduce` | 11 | 10 / 11 | 0 |
| **Total** | | | **96** | **86 / 96 (89.6%)** | **3** |

### Human reviewer notes (`summary-v1`)

- **NLP (`1706.03762`)**
  - *Wrong*: In `understand` (`data-1`) and `reproduce` (`method-1`, `results-1`), Gemini stitched two non-adjacent sentences with `...` ellipsis, causing 3 quotes to fail exact-substring verification.
  - *Right*: Exact numbers (`28.4 BLEU`, `4.5 million sentence pairs`, `N = 6`) and missing details (`Dataset licence`, `Model inference energy consumption`) were captured accurately without guessing.
- **Computer Vision (`1512.03385`)**
  - *Wrong*: `understand` included only 1 `'ai'` explanation across 10 `'paper'` points, and `method-1` quoted inline equation notation (`F(x) := H(x)−x`) that `unpdf` extracts with different glyph spacing.
  - *Right*: `skim` achieved 7 / 7 verified quotes and surfaced the 1202-layer vs. 110-layer overfitting limitation on page 8.
- **Non-CS (`plos-pone-0195027`)**
  - *Wrong*: `reproduce` (`future-1`) concatenated two sentences with `...` ellipsis, and `understand` included only 1 `'ai'` explanation.
  - *Right*: Accurately extracted domain-specific microscopy details (Leica TCS SP8, Zeiss LSM 510 Meta, MATLAB R2015a) and flagged missing workstation/cost details in `notReported`.

---

## Prompt iteration → `summary-v2`

Changes in [prompts.ts](../src/lib/ai/prompts.ts):
1. Prohibited `...` / ellipsis and non-adjacent sentence merging in `'paper'` quotes, and instructed the model to prefer plain prose (8–22 contiguous words) over inline equations.
2. Required at least 2–3 brief `'ai'` plain-language explanations after technical `'paper'` points in `understand` depth.

### Before / After comparison (`summary-v1` vs `summary-v2`)

| Paper | Depth | `v1` verified | `v2` verified | `v1` `'ai'` pts | `v2` `'ai'` pts |
|---|---|---:|---:|---:|---:|
| `1706.03762` (NLP) | `skim` | 7 / 7 | 6 / 7 | 0 | 0 |
| `1706.03762` (NLP) | `understand` | 12 / 14 | 9 / 11 | 1 | 5 |
| `1706.03762` (NLP) | `reproduce` | 12 / 14 | 10 / 14 | 0 | 0 |
| `1512.03385` (CV) | `skim` | 7 / 7 | 6 / 7 | 0 | 0 |
| `1512.03385` (CV) | `understand` | 8 / 10 | 9 / 11 | 1 | 4 |
| `1512.03385` (CV) | `reproduce` | 12 / 14 | 12 / 12 | 0 | 0 |
| `plos-pone-0195027` (Non-CS) | `skim` | 7 / 7 | 7 / 7 | 0 | 0 |
| `plos-pone-0195027` (Non-CS) | `understand` | 11 / 12 | 12 / 13 | 1 | 2 |
| `plos-pone-0195027` (Non-CS) | `reproduce` | 10 / 11 | 15 / 16 | 0 | 0 |
| **Total** | | **86 / 96 (89.6%)** | **86 / 98 (87.8%)** | **3** | **11** |

### Human reviewer notes (`summary-v2`)

- **What improved**:
  - `understand` depth now provides 2–5 `'ai'` plain-language explanations per paper (11 total vs. 3 in `v1`), making technical sections much easier to follow.
  - Ellipsis (`...`) quote failures dropped from 4 in `v1` to 1 in `v2`, and CV `reproduce` reached 12 / 12 (100% verified).
- **Remaining gaps**:
  - Multi-line hyphenated terms (e.g. `English-to-German` across a column break in `1706.03762` p. 1) and inline math expressions (`1 / sqrt(dk)`, `PE(pos,2i)`) still occasionally fail literal substring matching against `unpdf` output.
