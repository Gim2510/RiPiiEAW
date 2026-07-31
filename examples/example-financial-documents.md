# Example: Financial Documents Processing

This example demonstrates how to process financial statements while protecting account information.

## Scenario

You need to analyze multiple financial documents:
- Bank statements
- Invoices
- Tax returns

All contain sensitive financial data that must be protected.

## Workflow

### Step 1: Organize Documents

```
financial-docs/
├── bank_statements/
│   ├── statement_jan.pdf
│   ├── statement_feb.pdf
│   └── statement_mar.pdf
├── invoices/
│   ├── invoice_001.pdf
│   └── invoice_002.pdf
└── tax/
    └── tax_return_2024.pdf
```

### Step 2: Anonymize All Documents

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "financial-docs"
  outputDir: ".ripii-output/financial"
  fileTypes: [".pdf"]
```

**Result**:
- All PDFs anonymized
- Combined dictionary: `dizionario_globale.json`
- Statistics: total entities found across all documents

### Step 3: Analyze Each Document

Read and analyze each anonymized file:

```
@read file=".ripii-output/financial/statement_jan_anonimizzato.txt"
@read file=".ripii-output/financial/invoice_001_anonimizzato.txt"
```

Generate analysis with placeholders:

```markdown
# Financial Analysis Q1 2024

## Bank Accounts
- Account [IBAN_1]: Balance [AMOUNT_1]
- Account [IBAN_2]: Balance [AMOUNT_2]

## Income
- Total income: [AMOUNT_3]
- Source: [ORG_1] ([PIVA_1])

## Expenses
- Total expenses: [AMOUNT_4]
- Major categories:
  - Rent: [AMOUNT_5]
  - Utilities: [AMOUNT_6]

## Tax Summary
- Taxable income: [AMOUNT_7]
- Tax due: [AMOUNT_8]
- Tax ID: [CF_1]
```

### Step 4: Consolidated Report

Create a comprehensive analysis:

```markdown
# Q1 2024 Financial Summary

## Overview
- Period: January - March 2024
- Accounts analyzed: 2
- Documents processed: 6

## Cash Flow
- Opening balance: [AMOUNT_1]
- Income: +[AMOUNT_3]
- Expenses: -[AMOUNT_4]
- Closing balance: [AMOUNT_9]

## Key Observations
1. Income from [ORG_1] represents primary revenue
2. Expenses stable across quarter
3. Tax liability: [AMOUNT_8]
```

### Step 5: Restore and Save

```
@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/financial/report_placeholder.md"
  dictionaryPath: ".ripii-output/financial/dizionario_globale.json"
  outputFile: "reports/financial_q1_2024_final.md"
```

## Multi-Document Benefits

- **Consolidated Analysis**: LLM sees patterns across documents
- **Consistent Placeholders**: Same account = same placeholder
- **Single Dictionary**: One mapping for all documents
- **Comprehensive Report**: Complete financial picture

## Privacy Considerations

| Document Type | Sensitive Data | Protected By |
|--------------|----------------|--------------|
| Bank statements | Account numbers, balances | IBAN, AMOUNT anonymization |
| Invoices | VAT numbers, amounts | PIVA, AMOUNT anonymization |
| Tax returns | Tax ID, income | CF, AMOUNT anonymization |

## Security Tips

1. **Delete dictionary after use** if not needed long-term
2. **Store final reports securely** (encrypted folder)
3. **Use separate output directories** for different projects
4. **Review anonymized text** before sending to LLM
