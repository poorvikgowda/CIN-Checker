# 02 — CIN and LLPIN Structure and Validation Logic

> **Note:** This is a genuine development decision log summarized from the actual research and implementation session. It is not a raw ChatGPT export.

## Research Findings

Web research was conducted against publicly available MCA CIN/LLPIN documentation before writing validators so no codes or rules were guessed.

### Corporate Identity Number (CIN) — 21 Characters

Example structural format: `L17110MH1973PLC019786`

| Segment | Positions | Rule Implemented |
| :--- | :--- | :--- |
| Listing status | `1` | Must be `L` (Listed) or `U` (Unlisted) |
| Industry code (NIC) | `2–6` | Must be 5 numeric digits |
| State / ROC code | `7–8` | Must be 2 alphabetic characters found in `STATE_CODES` |
| Incorporation year | `9–12` | Must be 4 numeric digits between `1850` and the current year |
| Company classification | `13–15` | Must be 3 alphabetic characters (known codes decoded; unknown 3-letter codes warn rather than reject) |
| ROC registration number | `16–21` | Must be 6 numeric digits (`000000` triggers a warning) |

### LLP Identification Number (LLPIN) — 7 Normalized Characters

Example structural format: `AAA-1234` (normalized to `AAA1234`)

- Positions `1–3`: 3 alphabetic batch letters (`A–Z`).
- Optional single presentation hyphen strictly between positions 3 and 4 (`^[A-Z]{3}-[0-9]{4}$`).
- Positions `4–7`: 4 numeric sequential digits (`0–9`).
- **Crucial design constraint:** LLPINs do **not** encode listing status, state, incorporation year, company classification, or industry code. The validator deliberately leaves those fields `null` and the UI/CSV display `N/A`.

## Subtle Mapping Decisions & Challenges

### 1. State / ROC Codes (`src/data/stateCodes.ts` — 51 Entries)

Rather than maintaining a naive 28-state list, research showed MCA CINs also contain Union Territory codes, historical/renamed codes, and decentralized regional sub-ROC codes:

- **28 current states** (including `CT` for Chhattisgarh, `OD` for Odisha, `TS` for Telangana, `UT` for Uttarakhand).
- **8 Union Territories** (`AN`, `CH`, `DL`, `DN`, `JK`, `LA`, `LD`, `PY`).
- **8 historical / alternate codes** flagged with `isHistorical: true` and `supersededBy`:
  - `CG` (→ `CT`), `DD` (→ `DN`, merged 2020), `LH` (→ `LA`), `OR` (→ `OD`), `TG` (→ `TS`), `UA`/`UK`/`UR` (→ `UT`).
- **7 regional sub-ROC jurisdiction codes** (`category: 'roc'`):
  - `DC` (Delhi-II), `ME` (Nagpur), `MR` (Mumbai-II), `PN` (Pune), `TZ` (Coimbatore), `UW` (UP-II / Noida), `WR` (Kolkata-II).

Historical codes keep the CIN structurally valid while emitting an explicit warning explaining the transition rather than silently replacing the original code.

### 2. Company Type Codes (`src/data/companyTypes.ts` — 12 Entries)

Implemented documented codes: `PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `FLC`, `FTC`, `NPL`, `GAP`, `GAT`, `ULL`, `ULT`.

- **`OPC` nuance:** Research confirmed modern Companies Act 2013 filings can contain `OPC` in positions 13–15, while older records/master views treat OPC as a separate class attribute. We included `OPC` with an explicit note recommending confirmation in official MCA master data.
- **`FLC` nuance:** Secondary sources differ on `FLC` (Financial Lease Company vs. public subsidiary of a foreign company). Cross-checking confirmed **Financial Lease Company (Public)** as the primary label, with an honest note referencing the alternate wording in secondary guides.
- **Unknown 3-letter codes:** Because MCA may introduce new codes over time, an unknown alphabetic code like `XYZ` preserves structural validity (`isValid: true`) and adds a warning (`CIN_UNKNOWN_COMPANY_TYPE`) instead of falsely rejecting the CIN.

### 3. Year Plausibility

Used `MIN_INCORPORATION_YEAR = 1850` (covering surviving colonial-era Companies Act entities) through `referenceYear` (defaults to `new Date().getFullYear()`, injectable for deterministic unit tests).

### 4. Strict Hyphen Normalization for LLPIN

A naive `.replace(/-/g, '')` would silently accept broken identifiers like `AA-12345` or `AAA--1234`. Instead, `src/utils/normalize.ts` only strips a hyphen when the uppercased input matches `^[A-Z]{3}-[0-9]{4}$`. Malformed CINs never have internal hyphens stripped.
