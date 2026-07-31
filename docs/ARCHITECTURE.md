# Architecture

System design and security model for RiPiiEAW.

## System Overview

RiPiiEAW is built on a **privacy-first architecture** where sensitive data never leaves the local machine in its original form.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        RiPiiEAW System                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │   OpenCode   │    │  rizzo-pii   │    │  LLM Provider│          │
│  │              │    │              │    │  (optional)  │          │
│  │  • Custom    │    │  • mmBERT    │    │              │          │
│  │    Tools     │    │  • Regex     │    │  • GPT       │          │
│  │  • Skills    │    │  • Checksum  │    │  • Claude    │          │
│  │  • Agents    │    │              │    │  • Gemini    │          │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘          │
│         │                   │                    │                   │
│         │          ┌────────┴────────┐           │                   │
│         │          │   Data Flow     │           │                   │
│         │          │                 │           │                   │
│         └──────────┤  Placeholders   ├───────────┘                   │
│                    │  ONLY           │                               │
│                    │                 │                               │
│                    └────────┬────────┘                               │
│                             │                                        │
│                    ┌────────┴────────┐                               │
│                    │  Local Storage  │                               │
│                    │                 │                               │
│                    │  • Documents    │                               │
│                    │  • Dictionary   │                               │
│                    │  • Reports      │                               │
│                    └─────────────────┘                               │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. OpenCode Layer

**Custom Tools** (`tools/rizzo-pii.ts`):
- `rizzo-pii_anonymize` - Text anonymization
- `rizzo-pii_anonymizeFile` - File anonymization
- `rizzo-pii_anonymizeDirectory` - Directory anonymization
- `rizzo-pii_restoreToFile` - Value restoration
- `rizzo-pii_status` - System status check

**Skill** (`skills/ripii-eaw/SKILL.md`):
- Orchestrates the complete workflow
- Guides the user through each step
- Ensures privacy boundaries are maintained

### 2. rizzo-pii Layer

**Model** (mmBERT-base):
- Token classification (BIO format)
- 22 PII categories
- 8192 token context
- CPU inference (~0.5GB RAM)

**Regex + Checksum Network**:
- EMAIL: RFC 5322 pattern
- CF: 16-char + Italian checksum
- PIVA: 11-digit + Italian checksum
- IBAN: ISO 13616 + mod-97
- CREDITCARD: Luhn algorithm
- TELEPHONENUM: Italian patterns
- AMOUNT: Currency patterns
- TARGA: Italian plate pattern

**Merge & Prioritize**:
```
Priority order:
1. Checksum-validated matches (highest)
2. Regex matches
3. Model predictions (lowest)

Constraints:
- No overlapping entities
- Longer matches preferred
- Same values share placeholder
```

### 3. LLM Layer

The LLM (local or cloud) receives **only anonymized text**:

```
Input to LLM:
  "Il Sig. [FULLNAME_1], C.F. [CF_1], residente in [STREET_1]..."

LLM never sees:
  "Il Sig. Nome Cognome, C.F. NMECGN80A01H501Z, residente in Via Esempio 1..."
```

## Data Flow Architecture

### Anonymization Flow

```
Document (PDF/TXT)
    │
    ├──> Text Extraction (PyMuPDF for PDF)
    │
    ├──> Chunking (120 words, 20 overlap)
    │
    ├──> Parallel Processing
    │    ├──> Neural Model (mmBERT)
    │    └──> Regex + Checksum Network
    │
    ├──> Merge Results
    │    └──> Prioritize by validation
    │
    ├──> Assign Placeholders
    │    └──> Deduplicate same values
    │
    └──> Output
         ├──> Anonymized text
         └──> Mapping dictionary
```

### Restoration Flow

```
Report with Placeholders
    │
    ├──> Load Dictionary
    │
    ├──> Sort Placeholders (longest first)
    │
    ├──> Replace Placeholders
    │    └──> Regex-based replacement
    │
    └──> Output
         └──> Final report (saved to file)
```

## Security Architecture

### Trust Boundaries

```
┌─────────────────────────────────────────────────────────────────┐
│                    TRUST ZONES                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  ZONE 1: LOCAL MACHINE (FULLY TRUSTED)                  │   │
│  │                                                          │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │   │
│  │  │  Original    │  │  rizzo-pii   │  │  Dictionary  │  │   │
│  │  │  Documents   │  │  Model       │  │  (mapping)   │  │   │
│  │  │              │  │              │  │              │  │   │
│  │  │  REAL DATA   │  │  REAL DATA   │  │  REAL DATA   │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │   │
│  │         │                 │                 │            │   │
│  │         └─────────────────┼─────────────────┘            │   │
│  │                           │                               │   │
│  └───────────────────────────┼───────────────────────────────┘   │
│                              │                                    │
│                   ┌──────────┴──────────┐                        │
│                   │   SECURITY BOUNDARY  │                        │
│                   │                      │                        │
│                   │  ONLY PLACEHOLDERS   │                        │
│                   │  CROSS THIS LINE     │                        │
│                   │                      │                        │
│                   └──────────┬──────────┘                        │
│                              │                                    │
│  ┌───────────────────────────┼───────────────────────────────┐   │
│  │  ZONE 2: EXTERNAL (UNTRUSTED)                              │   │
│  │                              │                              │   │
│  │  ┌───────────────────────────┴───────────────────────────┐ │   │
│  │  │              CLOUD LLM (GPT, Claude, etc.)            │ │   │
│  │  │                                                        │ │   │
│  │  │  • Receives ONLY placeholders                          │ │   │
│  │  │  • Cannot reconstruct real values                      │ │   │
│  │  │  • No access to dictionary                             │ │   │
│  │  │  • Logs may contain placeholders (safe)                │ │   │
│  │  │                                                        │ │   │
│  │  └────────────────────────────────────────────────────────┘ │   │
│  │                                                              │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Data Classification

| Data Type | Classification | Location |
|-----------|---------------|----------|
| Original documents | SENSITIVE | Local only |
| Extracted text | SENSITIVE | Local only |
| Mapping dictionary | SENSITIVE | Local only |
| Restored report | SENSITIVE | Local only |
| Anonymized text | SAFE | Can be sent to LLM |
| Placeholders | SAFE | Can be processed by LLM |
| Statistics | SAFE | Can be shared |

### Privacy Guarantees

1. **No PII in LLM Context**: The model never sees real personal data
2. **Local Dictionary**: Mapping stays on the machine
3. **Direct File Write**: Restored data goes directly to file, not through model
4. **Offline Processing**: rizzo-pii runs without network access
5. **No Telemetry**: No data sent to external services

## Performance Architecture

### Inference Pipeline

```
Document Input
    │
    ├──> Text Extraction
    │    └──> ~100ms per page (PDF)
    │
    ├──> Chunking
    │    └──> ~10ms
    │
    ├──> Model Inference (per chunk)
    │    └──> ~100ms per chunk (CPU)
    │    └──> ~10ms per chunk (GPU)
    │
    ├──> Regex Detection
    │    └──> ~5ms
    │
    ├──> Merge & Prioritize
    │    └──> ~5ms
    │
    └──> Total: ~200-500ms per document (typical)
```

### Memory Usage

```
Component              Memory
─────────────────────────────
rizzo-pii model        ~0.5GB
Python runtime         ~0.2GB
Document processing    ~0.1GB
─────────────────────────────
Total                  ~0.8GB
```

## Extension Points

### Adding Custom PII Categories

1. Modify `anonymize_standalone.py`
2. Add new regex pattern to `DETECTORS`
3. Add checksum validation if needed
4. Update `TAG_MAP` in training script

### Adding New Output Formats

1. Extend `restoreToFile` tool
2. Add format conversion logic
3. Maintain privacy boundaries

### Integrating with Other Tools

1. Use custom tools as library
2. Call Python scripts directly
3. Use REST API (if implemented)

## Deployment Architecture

### Single User

```
Local Machine
    │
    ├──> OpenCode
    ├──> rizzo-pii
    └──> LLM Provider (optional)
```

### Team Deployment

```
Shared Server
    │
    ├──> rizzo-pii (shared model)
    │
    ├──> User 1: OpenCode + custom tools
    ├──> User 2: OpenCode + custom tools
    └──> User 3: OpenCode + custom tools
```

## Future Architecture

### Planned Enhancements

1. **REST API**: Standalone service for rizzo-pii
2. **Web UI**: Browser-based interface
3. **Plugin System**: Custom PII categories
4. **Batch Processing**: Optimized for large volumes
5. **PDF Output**: Redacted PDF generation

### Integration Roadmap

```
Current:
  OpenCode → Custom Tools → rizzo-pii → LLM

Future:
  OpenCode → Custom Tools → REST API → rizzo-pii → LLM
                                    ↓
                              Web UI
                                    ↓
                              Batch Processing
```

## References

- [rizzo-pii Technical Report](https://github.com/Rizzo-AI-Academy/rizzo-pii/blob/main/report/rizzo-pii-report.pdf)
- [OpenCode Architecture](https://opencode.ai/docs)
- [GDPR Data Minimization](https://gdpr-info.eu/art-5-gdpr/)
