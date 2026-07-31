# Usage Guide

Practical examples and use cases for RiPiiEAW.

## Basic Workflow

### 1. Anonymize a Single File

```
@tool rizzo-pii_anonymizeFile
  filePath: "path/to/document.pdf"
  outputDir: ".ripii-output"
```

**Output**:
- `document_anonimizzato.txt` - Anonymized text
- `document_dizionario.json` - Mapping dictionary (saved locally)

### 2. Anonymize a Directory

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "path/to/documents"
  outputDir: ".ripii-output"
  fileTypes: [".txt", ".md", ".pdf"]
```

**Output**:
- Multiple `*_anonimizzato.txt` files
- `dizionario_globale.json` - Combined dictionary

### 3. Analyze Anonymized Content

```
@read file=".ripii-output/document_anonimizzato.txt"
```

The model sees only placeholders like `[FULLNAME_1]`, `[CF_1]`, etc.

### 4. Generate Report with Placeholders

Create your analysis report using placeholders:

```markdown
# Analysis Report

## Summary
Document type: Contract
Parties involved:
- [FULLNAME_1] - Main contractor
- [ORG_1] - Company
- [CF_1] - Tax ID

## Key Terms
- Amount: [AMOUNT_1]
- Date: [DATE_1]
- Location: [CITY_1]
```

### 5. Restore Real Values

```
@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/report_placeholder.md"
  dictionaryPath: ".ripii-output/dizionario_globale.json"
  outputFile: "report_final.md"
```

**Output**: Final report with real values restored, saved directly to file.

## Using the Skill

The easiest way to use RiPiiEAW is through the skill:

```
@skill ripii-eaw
```

The skill guides you through the complete workflow:
1. Anonymize documents
2. Analyze content
3. Generate report
4. Restore values
5. Save final output

## Use Case Examples

### Legal Contract Analysis

**Scenario**: Analyze a legal contract without exposing client information.

```
@tool rizzo-pii_anonymizeFile
  filePath: "contracts/client_contract.pdf"
  outputDir: ".ripii-output/contracts"

@read file=".ripii-output/contracts/client_contract_anonimizzato.txt"

# Analyze and create report with placeholders
# ...

@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/contracts/report_placeholder.md"
  dictionaryPath: ".ripii-output/contracts/dizionario_globale.json"
  outputFile: "contracts/report_final.md"
```

### Financial Document Processing

**Scenario**: Process financial statements while protecting account numbers.

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "financial/statements"
  outputDir: ".ripii-output/financial"
  fileTypes: [".pdf", ".txt"]

# Read and analyze anonymized files
# Generate summary with placeholders
# Restore and save final report
```

### Medical Records Analysis

**Scenario**: Analyze medical records while maintaining patient privacy (HIPAA/GDPR).

```
@tool rizzo-pii_anonymizeFile
  filePath: "medical/patient_record.pdf"
  outputDir: ".ripii-output/medical"

# Analyze anonymized content
# Generate medical summary with placeholders
# Restore values to final report
```

### Batch Processing

**Scenario**: Process multiple documents at once.

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "all-documents"
  outputDir: ".ripii-output/batch"
  fileTypes: [".pdf", ".txt", ".md"]

# All files anonymized with combined dictionary
# Analyze each file
# Generate consolidated report
# Restore values
```

## Advanced Usage

### Custom Output Directory

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "documents"
  outputDir: "custom/output/path"
```

### Filter File Types

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "documents"
  fileTypes: [".pdf"]  # Only PDFs
```

### Anonymize Text Directly

```
@tool rizzo-pii_anonymize
  text: "Nome: Mario Rossi, CF: RSSMRA85H12F205Z"
  outputDir: ".ripii-output"
  dictionaryName: "custom_dict.json"
```

### Check System Status

```
@tool rizzo-pii_status
```

## Workflow Patterns

### Pattern 1: Single Document Analysis

```
1. Anonymize file
2. Read anonymized content
3. Analyze and generate report
4. Save report with placeholders
5. Restore values to final file
```

### Pattern 2: Multi-Document Comparison

```
1. Anonymize directory
2. Read multiple anonymized files
3. Compare and analyze
4. Generate comparison report
5. Restore values
```

### Pattern 3: Iterative Analysis

```
1. Anonymize documents
2. Initial analysis
3. Generate questions
4. Deep dive into specific sections
5. Generate comprehensive report
6. Restore values
```

## Best Practices

### 1. Organize Output Directories

```
.ripii-output/
├── project-name/
│   ├── documents/
│   │   ├── file1_anonimizzato.txt
│   │   ├── file2_anonimizzato.txt
│   │   └── dizionario_globale.json
│   └── reports/
│       ├── report_placeholder.md
│       └── report_final.md
```

### 2. Use Descriptive Names

```
@tool rizzo-pii_anonymizeDirectory
  dirPath: "contracts/2024/Q1"
  outputDir: ".ripii-output/contracts-2024-Q1"
```

### 3. Verify Anonymization

After anonymization, check the output:

```
@read file=".ripii-output/document_anonimizzato.txt"
```

Verify that:
- All PII is replaced with placeholders
- No real data is visible
- Placeholders are consistent

### 4. Secure Dictionary Files

Dictionary files contain the mapping between placeholders and real values. Keep them secure:

```bash
# Add to .gitignore
.ripii-output/**/dizionario*.json
```

### 5. Clean Up

After completing analysis:

```bash
# Keep final reports
# Remove intermediate files if needed
rm .ripii-output/*/report_placeholder.md
```

## Troubleshooting

### Issue: Placeholders Not Restored

**Cause**: Dictionary file mismatch

**Solution**: Ensure you're using the correct dictionary file from the same anonymization session.

### Issue: Incomplete Anonymization

**Cause**: Some PII not detected

**Solution**: 
- Check if PII category is supported (22 categories)
- Verify document is readable
- Try extracting text manually from PDF

### Issue: Slow Performance

**Cause**: Large documents or many files

**Solution**:
- Process files in batches
- Use specific file types filter
- Consider splitting large PDFs

## Tips

### Tip 1: Preview Before Processing

```
@read file="document.pdf"  # Check if readable
@tool rizzo-pii_anonymizeFile filePath="document.pdf"
@read file=".ripii-output/document_anonimizzato.txt"  # Verify anonymization
```

### Tip 2: Use Consistent Naming

```
# Good
.ripii-output/project-name/

# Avoid
.ripii-output/temp1/
.ripii-output/test/
```

### Tip 3: Document Your Analysis

Keep a log of what you analyzed:

```markdown
# Analysis Log

## 2024-01-15
- Analyzed: contracts/2024/Q1/
- Files: 5 PDFs
- Output: .ripii-output/contracts-2024-Q1/
- Report: reports/contracts-analysis.md
```

## Examples

See the [`examples/`](../examples/) directory for complete worked examples:

- `example-contract-analysis.md` - Legal contract analysis
- `example-financial-documents.md` - Financial statement processing
- `example-medical-records.md` - Medical record analysis

## Next Steps

- Read [TECHNICAL.md](TECHNICAL.md) for architecture details
- Read [ARCHITECTURE.md](ARCHITECTURE.md) for system design
- Check [CONTRIBUTING.md](../CONTRIBUTING.md) to contribute
