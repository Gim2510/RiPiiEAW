# Example: Legal Contract Analysis

This example demonstrates how to analyze a legal contract while protecting client privacy.

## Scenario

You receive a contract PDF and need to:
- Extract key terms
- Identify parties involved
- Summarize obligations
- Generate a report for your team

## Workflow

### Step 1: Anonymize the Contract

```
@tool rizzo-pii_anonymizeFile
  filePath: "contracts/contract_2024.pdf"
  outputDir: ".ripii-output/contract-analysis"
```

**Result**:
- `contract_2024_anonimizzato.txt` - Anonymized text
- `contract_2024_dizionario.json` - Local dictionary

### Step 2: Read Anonymized Content

```
@read file=".ripii-output/contract-analysis/contract_2024_anonimizzato.txt"
```

**What the model sees**:
```
CONTRACT AGREEMENT

Between:
Party A: [FULLNAME_1]
Tax Code: [CF_1]
Address: [STREET_1] [BUILDINGNUM_1], [CITY_1]

Party B: [ORG_1]
VAT Number: [PIVA_1]
Address: [STREET_2] [BUILDINGNUM_2], [CITY_2]

OBJECT:
Provision of professional services

AMOUNT: [AMOUNT_1]
Payment: IBAN [IBAN_1]
Date: [DATE_1]
```

### Step 3: Analyze and Generate Report

Create analysis with placeholders:

```markdown
# Contract Analysis Report

## Parties
- **[FULLNAME_1]**: Individual contractor (Tax ID: [CF_1])
- **[ORG_1]**: Company (VAT: [PIVA_1])

## Key Terms
- **Service**: Professional services
- **Amount**: [AMOUNT_1]
- **Payment Method**: Bank transfer to IBAN [IBAN_1]
- **Date**: [DATE_1]

## Obligations
- [FULLNAME_1] must deliver services as specified
- [ORG_1] must pay [AMOUNT_1] by [DATE_1]

## Notes
- Contract is between individual and company
- Payment via bank transfer
- Standard service agreement
```

### Step 4: Save Report with Placeholders

```
@write file=".ripii-output/contract-analysis/report_placeholder.md" content="[report with placeholders]"
```

### Step 5: Restore Real Values

```
@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/contract-analysis/report_placeholder.md"
  dictionaryPath: ".ripii-output/contract-analysis/contract_2024_dizionario.json"
  outputFile: "reports/contract_analysis_final.md"
```

### Step 6: Review Final Report

The final report `reports/contract_analysis_final.md` contains all real values restored.

## Privacy Summary

| Data | Seen by LLM? | Location |
|------|-------------|----------|
| Original contract | No | Local only |
| Anonymized text | Yes | Sent to LLM |
| Dictionary | No | Local only |
| Final report | No | Local file only |

## Benefits

- LLM can analyze contract structure and terms
- No personal data exposed to cloud provider
- Final report has all real values for internal use
- Dictionary can be securely deleted after use
