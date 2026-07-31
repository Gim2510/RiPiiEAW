# RiPiiEAW Technical Documentation

## Architecture Overview

RiPiiEAW implements a three-stage privacy-first pipeline for document analysis:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         RiPiiEAW Architecture                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────┐      ┌──────────────────┐      ┌──────────────┐  │
│  │   Stage 1:       │      │   Stage 2:       │      │   Stage 3:   │  │
│  │   ENCRYPT        │      │   ANALYZE        │      │   WRITE      │  │
│  │                  │      │                  │      │              │  │
│  │  • Read PDF/text │      │  • LLM processes │      │  • Restore   │  │
│  │  • Detect PII    │─────>│  • Generate      │─────>│  • Save to   │  │
│  │  • Anonymize     │      │    report        │      │    file      │  │
│  │  • Save dict     │      │  • NO real data  │      │  • NO model  │  │
│  │                  │      │    exposed       │      │    exposure  │  │
│  └──────────────────┘      └──────────────────┘      └──────────────┘  │
│         │                          │                          │          │
│         ▼                          ▼                          ▼          │
│  ┌──────────────────┐      ┌──────────────────┐      ┌──────────────┐  │
│  │  LOCAL ONLY      │      │  LOCAL or CLOUD  │      │  LOCAL ONLY  │  │
│  │  rizzo-pii       │      │  LLM (GPT, etc.) │      │  File I/O    │  │
│  │  CPU inference   │      │  Placeholder     │      │  Dictionary  │  │
│  │  ~0.5GB RAM      │      │  text only       │      │  lookup      │  │
│  └──────────────────┘      └──────────────────┘      └──────────────┘  │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. rizzo-pii (Local PII Detection)

**Location**: `C:\Users\<user>\rizzo-pii\` (default, configurable via `RIZZO_PII_DIR`)

**Model**: mmBERT-base (ModernBERT architecture)
- Parameters: ~0.3B
- Memory: ~0.5GB RAM
- Context: 8192 tokens native
- Inference: CPU-only, no GPU required

**Detection Pipeline**:

```
┌─────────────────────────────────────────────────────────────┐
│                  rizzo-pii Detection Pipeline                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Input Text                                                  │
│      │                                                       │
│      ├──> Neural Model (mmBERT)                              │
│      │    └─> Token classification (BIO format)             │
│      │    └─> 22 PII categories                             │
│      │    └─> Chunked processing (120 words, 20 overlap)    │
│      │                                                       │
│      ├──> Regex + Checksum Network                           │
│      │    └─> EMAIL: RFC 5322 pattern                       │
│      │    └─> CF: 16-char + checksum (Italian tax code)     │
│      │    └─> PIVA: 11-digit + checksum (Italian VAT)       │
│      │    └─> IBAN: ISO 13616 + mod-97 checksum             │
│      │    └─> CREDITCARD: 13-19 digits + Luhn checksum      │
│      │    └─> TELEPHONENUM: Italian phone patterns          │
│      │    └─> AMOUNT: Currency patterns                     │
│      │    └─> TARGA: Italian plate pattern (AB 123 CD)      │
│      │                                                       │
│      └──> Merge & Prioritize                                 │
│           └─> Checksum-validated > Regex > Model score       │
│           └─> Longer matches > Shorter matches               │
│           └─> No overlapping entities                        │
│                                                              │
│  Output                                                      │
│      ├──> Anonymized text (with placeholders)                │
│      ├──> Mapping dictionary {placeholder: real_value}       │
│      └──> Statistics (entities, unique values, by_label)     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Placeholder Format**:

```
[LABEL_N]

Where:
- LABEL = PII category (FULLNAME, CF, PIVA, IBAN, etc.)
- N = Sequential number (1, 2, 3, ...)

Example (fittizio):
[FULLNAME_1] = "Nome Cognome"
[CF_1] = "NMECGN80A01H501Z"
[IBAN_1] = "IT00X0000000000000000000000"
```

**Deduplication**: Same values share the same placeholder:
```
Same name appears 3 times → all become [FULLNAME_1]
```

### 2. OpenCode Custom Tools

**Location**: `~/.config/opencode/tools/rizzo-pii.ts`

**Tools Provided**:

| Tool | Description | Input | Output |
|------|-------------|-------|--------|
| `rizzo-pii_anonymize` | Anonymize text string | text | anonymized text + dict file path |
| `rizzo-pii_anonymizeFile` | Anonymize single file | filePath | file paths + stats |
| `rizzo-pii_anonymizeDirectory` | Anonymize directory | dirPath | file paths + stats |
| `rizzo-pii_restoreToFile` | Restore values to file | inputFile, dictPath, outputFile | file path + stats |
| `rizzo-pii_status` | Check installation | none | status info |

**Privacy Guarantees**:

```typescript
// anonymizeFile returns ONLY:
{
  success: true,
  anonymizedFile: "path/to/anon.txt",   // Path only
  dictionaryFile: "path/to/dict.json",  // Path only
  entities: 42,                          // Stats only
  uniqueValues: 28,                      // Stats only
  message: "..."
}

// NO mapping returned to model
// NO real values exposed
```

### 3. RiPiiEAW Skill

**Location**: `~/.config/opencode/skills/ripii-eaw/SKILL.md`

**Workflow Orchestration**:

```
@skill ripii-eaw
    │
    ├──> Step 1: Anonymize directory
    │    └─> @tool rizzo-pii_anonymizeDirectory
    │    └─> Saves: .ripii-output/
    │         ├── file1_anonimizzato.txt
    │         ├── file2_anonimizzato.txt
    │         └── dizionario_globale.json
    │
    ├──> Step 2: Read anonymized files
    │    └─> @read file=".ripii-output/file1_anonimizzato.txt"
    │    └─> Model sees ONLY placeholders
    │
    ├──> Step 3: Analyze content
    │    └─> Extract information
    │    └─> Generate summary
    │    └─> Create report with placeholders
    │
    ├──> Step 4: Save report with placeholders
    │    └─> @write file=".ripii-output/report_placeholder.md"
    │
    ├──> Step 5: Restore real values
    │    └─> @tool rizzo-pii_restoreToFile
    │         ├── inputFile: report_placeholder.md
    │         ├── dictionaryPath: dizionario_globale.json
    │         └── outputFile: report_final.md
    │
    └──> Step 6: Communicate result
         └─> "Report ready in report_final.md"
         └─> Model NEVER sees restored data
```

## Data Flow Security Model

### Threat Model

| Threat | Mitigation |
|--------|------------|
| LLM provider sees PII | Anonymization happens before LLM call |
| Dictionary leaked | Saved locally, never sent to API |
| Restored data exposed | Written directly to file, not returned to model |
| Model context leak | Only placeholders in context window |
| Network interception | rizzo-pii runs offline, no API calls |

### Privacy Boundaries

```
┌─────────────────────────────────────────────────────────────┐
│                    PRIVACY BOUNDARY                           │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              LOCAL MACHINE (TRUSTED)                   │  │
│  │                                                        │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │  │
│  │  │  Original    │  │  Dictionary  │  │  Restored  │  │  │
│  │  │  Documents   │  │  (mapping)   │  │  Report    │  │  │
│  │  │              │  │              │  │            │  │  │
│  │  │  REAL DATA   │  │  REAL DATA   │  │  REAL DATA │  │  │
│  │  └──────────────┘  └──────────────┘  └────────────┘  │  │
│  │         │                  │                 │         │  │
│  │         └──────────────────┼─────────────────┘         │  │
│  │                            │                            │  │
│  └────────────────────────────┼────────────────────────────┘  │
│                               │                                │
│                    ┌──────────┴──────────┐                    │
│                    │   BOUNDARY CROSSING  │                    │
│                    │  ONLY PLACEHOLDERS   │                    │
│                    │  [FULLNAME_1]        │                    │
│                    │  [CF_1]              │                    │
│                    │  [IBAN_1]            │                    │
│                    └──────────┬──────────┘                    │
│                               │                                │
│  ┌────────────────────────────┼────────────────────────────┐  │
│  │              EXTERNAL (UNTRUSTED)                        │  │
│  │  ┌─────────────────────────┴─────────────────────────┐  │  │
│  │  │              CLOUD LLM (GPT, Claude, etc.)        │  │  │
│  │  │  • Sees ONLY placeholders                          │  │  │
│  │  │  • Cannot reconstruct real values                  │  │  │
│  │  │  • No access to dictionary                         │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Checksum Validation

rizzo-pii validates structured identifiers mathematically:

### Codice Fiscale (Italian Tax Code)

```
Format: 16 alphanumeric characters
Example (fittizio): NMECGN80A01H501Z

Algorithm:
1. Take first 15 characters
2. Apply odd/even position mapping
3. Sum all values
4. Check character = chr(65 + sum % 26)
5. Must match 16th character

Validation: pass if checksum matches
```

### Partita IVA (Italian VAT Number)

```
Format: 11 digits
Example (fittizio): 01234567890

Algorithm (Luhn-like):
1. Sum digits at even positions
2. Double digits at odd positions
3. If doubled value > 9, subtract 9
4. Sum all values
5. Check digit = (10 - sum % 10) % 10
6. Must match 11th digit

Validation: pass if checksum matches
```

### IBAN (International Bank Account Number)

```
Format: 2 letters + 2 check digits + up to 30 alphanumeric
Example (fittizio): IT99X0123456789012345678901

Algorithm (ISO 13616):
1. Move first 4 characters to end
2. Replace letters with numbers (A=10, B=11, ..., Z=35)
3. Calculate mod-97 of resulting number
4. Result must equal 1

Validation: pass if mod-97 == 1
```

### Credit Card (Luhn Algorithm)

```
Format: 13-19 digits
Example (fittizio): 4000 0000 0000 0000 (test number)

Algorithm:
1. Starting from rightmost digit, double every second digit
2. If doubled value > 9, subtract 9
3. Sum all digits
4. Total mod 10 must equal 0

Validation: pass if sum % 10 == 0
```

## Performance Characteristics

| Metric | Value |
|--------|-------|
| Model size | ~0.3B parameters |
| Memory usage | ~0.5GB RAM |
| Disk space | ~1.2GB (model + dependencies) |
| Inference speed | ~100ms per chunk (CPU) |
| Chunk size | 120 words, 20 word overlap |
| Max context | 8192 tokens (native) |
| Supported languages | Italian (primary), 7 others (trained) |

## File Structure

```
RiPiiEAW/
├── README.md                          # Main documentation
├── LICENSE                            # MIT License
├── CONTRIBUTING.md                    # Contribution guidelines
├── docs/
│   ├── INSTALLATION.md               # Detailed installation guide
│   ├── TECHNICAL.md                  # This file
│   ├── USAGE.md                      # Usage examples
│   └── ARCHITECTURE.md               # System architecture
├── skills/
│   └── ripii-eaw/
│       └── SKILL.md                  # OpenCode skill definition
├── tools/
│   └── rizzo-pii.ts                  # OpenCode custom tools
├── scripts/
│   ├── setup.ps1                     # Windows setup script
│   ├── setup.sh                      # Linux/macOS setup script
│   ├── anonymize_pdf.py              # PDF anonymization script
│   └── restore_report.py             # Report restoration script
└── examples/
    ├── example-contract-analysis.md  # Legal contract example
    ├── example-financial-documents.md # Financial docs example
    └── example-medical-records.md    # Medical records example
```

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `Modello non trovato` | rizzo-pii not installed | Run setup script |
| `File vuoto` | Empty or unreadable file | Check file permissions |
| `Nessun file trovato` | No matching files in directory | Check `fileTypes` parameter |
| `PDF non supportato` | Corrupted PDF | Try extracting text manually |
| `Checksum fallito` | Invalid PII format | Check input data format |

### Debugging

Enable debug logging:

```bash
# Set environment variable
$env:RIZZO_PII_DEBUG = "1"  # Windows
export RIZZO_PII_DEBUG=1    # Linux/macOS
```

## Testing

```bash
# Run Python tests
cd scripts
python -m pytest test_anonymize.py -v

# Test full workflow
cd examples
./run_test.sh
```

## Troubleshooting

### Model Loading Issues

```
Problem: "classifier.weight MISSING"
Cause: Using backbone model instead of trained PII model
Solution: Download trained model from HuggingFace (rizzoaiacademy/rizzo-pii-0.3B)
```

### Memory Issues

```
Problem: Out of memory during inference
Cause: Large document exceeding chunk size
Solution: Document is automatically chunked; if still failing, reduce chunk size in anonymize_standalone.py
```

### Tool Not Found

```
Problem: "tool rizzo-pii_* not found"
Cause: Custom tool not copied to OpenCode directory
Solution: Copy tools/rizzo-pii.ts to ~/.config/opencode/tools/
```

## Future Enhancements

- [ ] Support for additional languages
- [ ] Batch processing optimization
- [ ] PDF output with redacted text
- [ ] Web UI for non-technical users
- [ ] Integration with other LLM frameworks
- [ ] Plugin system for custom PII categories

## References

- [rizzo-pii Original Project](https://github.com/Rizzo-AI-Academy/rizzo-pii)
- [mmBERT Paper](https://arxiv.org/abs/2002.03178)
- [ModernBERT Architecture](https://huggingface.co/jhu-clsp/mmBERT-base)
- [GDPR Article 5 - Data Minimization](https://gdpr-info.eu/art-5-gdpr/)
- [OpenCode Documentation](https://opencode.ai/docs)
