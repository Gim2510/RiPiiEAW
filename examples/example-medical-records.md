# Example: Medical Records Analysis

This example demonstrates how to analyze medical records while maintaining patient privacy (HIPAA/GDPR compliance).

## Scenario

You need to analyze medical records for:
- Treatment summary
- Medication review
- Follow-up planning

All records contain protected health information (PHI).

## Workflow

### Step 1: Anonymize Medical Records

```
@tool rizzo-pii_anonymizeFile
  filePath: "medical/patient_record.pdf"
  outputDir: ".ripii-output/medical"
```

**Result**:
- `patient_record_anonimizzato.txt` - Anonymized medical text
- `patient_record_dizionario.json` - Local dictionary

### Step 2: Read Anonymized Content

```
@read file=".ripii-output/medical/patient_record_anonimizzato.txt"
```

**What the model sees**:
```
MEDICAL RECORD

Patient: [FULLNAME_1]
Date of Birth: [DATE_1]
Tax Code: [CF_1]
Phone: [TELEPHONENUM_1]

Attending Physician: Dr. [FULLNAME_2]
Tax Code: [CF_2]

DIAGNOSIS:
- Primary: [condition description]
- Secondary: [condition description]

MEDICATIONS:
- [medication name] [AMOUNT_1] - [frequency]
- [medication name] [AMOUNT_2] - [frequency]

EXAM RESULTS:
- [test name]: [value]
- [test name]: [value]

NEXT APPOINTMENT: [DATE_2]
```

### Step 3: Medical Analysis

Generate medical analysis with placeholders:

```markdown
# Medical Analysis Report

## Patient Information
- **Patient**: [FULLNAME_1]
- **DOB**: [DATE_1]
- **ID**: [CF_1]

## Diagnoses
1. Primary diagnosis: [condition]
2. Secondary diagnosis: [condition]

## Current Medications
| Medication | Dosage | Frequency |
|-----------|--------|-----------|
| [medication 1] | [AMOUNT_1] | [frequency] |
| [medication 2] | [AMOUNT_2] | [frequency] |

## Test Results
- [test 1]: [value] - [normal/abnormal]
- [test 2]: [value] - [normal/abnormal]

## Assessment
- Conditions appear [stable/improving/worsening]
- Medications [appropriate/need adjustment]
- Follow-up recommended: [DATE_2]

## Recommendations
1. Continue current medications
2. Schedule follow-up with Dr. [FULLNAME_2]
3. Monitor [specific condition]
```

### Step 4: Save and Restore

```
@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/medical/report_placeholder.md"
  dictionaryPath: ".ripii-output/medical/patient_record_dizionario.json"
  outputFile: "reports/medical_analysis_final.md"
```

## Compliance Notes

### HIPAA Considerations

- All PHI anonymized before LLM processing
- No patient identifiers in LLM context
- Dictionary contains PHI mapping (secure storage required)
- Final report contains PHI (access control required)

### GDPR Considerations

- Data minimization: only necessary data processed
- Purpose limitation: analysis for medical purposes only
- Storage limitation: delete dictionary after use
- Integrity and confidentiality: secure file storage

## Privacy Controls

| Control | Implementation |
|---------|---------------|
| Anonymization | rizzo-pii detects 22 PII categories |
| Local processing | No data leaves machine during anonymization |
| Secure storage | Dictionary and final report on local disk |
| Access control | File system permissions |
| Audit trail | Log of anonymization operations |

## Best Practices

1. **Use dedicated output directory** for medical records
2. **Encrypt final reports** if storing long-term
3. **Delete dictionary** after report generation
4. **Limit access** to final reports
5. **Document processing** for compliance audit

## Limitations

- Model optimized for Italian medical terminology
- Some medical abbreviations may not be detected
- Review anonymized text before LLM processing
- Verify all PHI is properly anonymized
