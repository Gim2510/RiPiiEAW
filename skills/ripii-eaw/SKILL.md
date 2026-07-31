---
name: ripii-eaw
description: RiPiiEAW - Privacy-first document analysis workflow. Anonymize sensitive documents with rizzo-pii (local model), analyze with LLM, restore real values. The model NEVER sees real personal data. GDPR compliant.
license: MIT
compatibility: opencode
metadata:
  audience: professionisti
  workflow: privacy-first-analysis
  project: RiPiiEAW
---

## What is RiPiiEAW?

RiPiiEAW (Rizzo Pii Encrypt-Analyze-Write) is a privacy-first workflow that:
1. **Anonymizes** documents locally using rizzo-pii (Italian PII model, 22 categories)
2. **Analyzes** anonymized content with LLM (local or cloud)
3. **Restores** real values from local dictionary to final report

**The LLM NEVER sees real personal data.**

## When to Use

- Analyzing contracts, invoices, legal acts, medical records
- Using cloud LLMs (GPT, Claude, Gemini) without exposing PII
- GDPR/HIPAA compliance requirements
- Processing Italian documents with CF, P.IVA, IBAN, cadastral data

## Workflow

### Step 1: Anonymize

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "<path-to-documents>"
  outputDir: ".ripii-output"
  fileTypes: [".txt", ".md", ".pdf"]
```

The tool:
- Reads all files from directory
- Anonymizes with rizzo-pii (local CPU model)
- Saves anonymized files to `.ripii-output/`
- Creates global dictionary `dizionario_globale.json`
- **Does NOT return mapping to model** (privacy guaranteed)

### Step 2: Read Anonymized Files

```
@read file=".ripii-output/<filename>_anonimizzato.txt"
```

**The model sees ONLY placeholders** like `[FULLNAME_1]`, `[CF_1]`, `[IBAN_1]`.

### Step 3: Analyze Content

Analyze according to your needs:
- Extract key information
- Generate summaries
- Identify patterns
- Create comparative tables
- Answer specific questions

**Important**: Use placeholders (`[FULLNAME_1]`, `[CF_1]`, etc.) in your analysis.

### Step 4: Generate Report with Placeholders

Create report with placeholders still present:

```markdown
# Analysis Report

## Parties Involved
- **[FULLNAME_1]**: Main role in contract
- **[ORG_1]**: Company involved
- **[CF_1]**: Tax ID

## Financial Data
- Total: [AMOUNT_1]
- Payment via: [IBAN_1]

## Notes
Document references [CITY_1] and [DATE_1] as key data.
```

### Step 5: Save Report with Placeholders

```
@write file=".ripii-output/report_placeholder.md" content="<report>"
```

### Step 6: Restore Real Values

```
@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/report_placeholder.md"
  dictionaryPath: ".ripii-output/dizionario_globale.json"
  outputFile: "report_final.md"
```

The tool:
- Reads global dictionary
- Replaces all placeholders with real values
- Saves final report to file
- **Does NOT return restored text to model** (privacy guaranteed)

### Step 7: Communicate Result

Final report saved in `report_final.md`. Model can tell user report is ready, but has no access to restored real data.

## Complete Example

```
# 1. Anonymize
@tool rizzo-pii_anonymizeDirectory
  dirPath: "./legal-documents"
  outputDir: ".ripii-output"

# 2. Read anonymized file
@read file=".ripii-output/contract_anonimizzato.txt"

# 3. Analyze and generate report (with placeholders)
[Content analysis...]

# 4. Save report with placeholders
@write file=".ripii-output/report_placeholder.md" content="[report with placeholders]"

# 5. Restore real values (saves to file, not exposed to model)
@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/report_placeholder.md"
  dictionaryPath: ".ripii-output/dizionario_globale.json"
  outputFile: "contract-report-final.md"

# 6. Communicate to user
"Report ready in contract-report-final.md"
```

## Prerequisites

1. **rizzo-pii installed**: Model in `C:\Users\<user>\rizzo-pii\` (or set `RIZZO_PII_DIR`)
2. **Custom tool available**: `rizzo-pii.ts` in `~/.config/opencode/tools/`
3. **Python venv**: Virtual environment with dependencies

## Security

- **100% local**: Anonymization runs on CPU, no external API calls
- **Privacy-first**: Model never sees real sensitive data
- **GDPR compliant**: Implements data minimization (Art. 5)
- **Reversible**: Local dictionary allows full restoration
- **Checksum validated**: IBAN, CF, P.IVA mathematically verified

## Supported PII Categories (22)

FULLNAME, CF, PIVA, IBAN, EMAIL, TELEPHONENUM, STREET, CITY, ZIPCODE, PROVINCE, DATE, AMOUNT, CREDITCARDNUMBER, TARGA, CATASTO, DOCID, ID_DOC, ORG, GENDER, AGE, TIME, BUILDINGNUM

## Limitations

- Model optimized for Italian (other languages trained but not certified)
- Some tags may be fragmented (DATE, long numbers)
- Best results with well-structured documents

## Resources

- Repository: https://github.com/YOUR_USERNAME/RiPiiEAW
- rizzo-pii: https://github.com/Rizzo-AI-Academy/rizzo-pii
- Documentation: See docs/ folder in repository
