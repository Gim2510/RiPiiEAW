# RiPiiEAW

**R**izzo **Pi**i **E**ncrypt-**A**nalyze-**W**rite

Privacy-first document analysis workflow powered by [rizzo-pii](https://github.com/Rizzo-AI-Academy/rizzo-pii) and OpenCode.

## What is RiPiiEAW?

RiPiiEAW is a complete privacy-first workflow for analyzing sensitive documents using LLMs (local or cloud) without exposing personal data. It combines:

- **rizzo-pii**: Local Italian PII detection model (22 categories, CPU-friendly)
- **OpenCode Custom Tools**: Automated anonymization and restoration
- **Privacy-First Architecture**: The LLM never sees real personal data

## How It Works

```
┌─────────────────────────────────────────────────────────────────┐
│                    RiPiiEAW Privacy Flow                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. LOCAL: rizzo-pii reads PDF/text and anonymizes              │
│     └─> Extracts PII (names, CF, P.IVA, IBAN, etc.)            │
│     └─> Replaces with placeholders ([FULLNAME_1], [CF_1], ...) │
│     └─> Saves mapping dictionary locally (never leaves device) │
│                                                                  │
│  2. LLM: Analyzes anonymized text only                          │
│     └─> Sees only placeholders, no real data                    │
│     └─> Generates reports, summaries, analysis                  │
│     └─> Works with cloud LLMs (GPT, Claude) safely             │
│                                                                  │
│  3. LOCAL: Restore real values from dictionary                  │
│     └─> Replaces placeholders with actual values                │
│     └─> Saves final report to file                              │
│     └─> LLM never sees restored data                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Features

- **100% Local Anonymization**: rizzo-pii runs on CPU, no GPU required
- **22 Italian PII Categories**: Including CF, P.IVA, IBAN, cadastral data
- **GDPR Compliant**: Implements data minimization (Art. 5) by design
- **Checksum Validation**: IBAN, CF, P.IVA, credit cards validated mathematically
- **PDF Support**: Extracts and anonymizes text from PDF documents
- **Reversible**: Full restoration of original values from local dictionary
- **OpenCode Integration**: Custom tools and skills for seamless workflow
- **Cloud LLM Safe**: Send anonymized text to GPT, Claude, Gemini without privacy concerns

## Quick Start

### Prerequisites

- Python 3.11+ installed
- Git installed
- OpenCode installed (`npm install -g opencode-ai`)
- ~2GB disk space for model and dependencies

### Installation

#### Windows (PowerShell)

```powershell
# Clone the repository
git clone https://github.com/YOUR_USERNAME/RiPiiEAW.git
cd RiPiiEAW

# Run setup script
.\scripts\setup.ps1
```

#### Linux/macOS (Bash)

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/RiPiiEAW.git
cd RiPiiEAW

# Run setup script
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### Configuration

After installation, configure OpenCode to use RiPiiEAW:

1. **Copy custom tool** to OpenCode tools directory:

```bash
# Windows
copy tools\rizzo-pii.ts %USERPROFILE%\.config\opencode\tools\

# Linux/macOS
cp tools/rizzo-pii.ts ~/.config/opencode/tools/
```

2. **Copy skill** to OpenCode skills directory:

```bash
# Windows
xcopy /E /I skills\ripii-eaw %USERPROFILE%\.config\opencode\skills\ripii-eaw

# Linux/macOS
cp -r skills/ripii-eaw ~/.config/opencode/skills/ripii-eaw
```

3. **Set environment variable** (optional, for custom rizzo-pii location):

```bash
# Windows PowerShell
$env:RIZZO_PII_DIR = "C:\path\to\rizzo-pii"

# Linux/macOS
export RIZZO_PII_DIR="/path/to/rizzo-pii"
```

### Usage

#### Using the Skill (Recommended)

Start OpenCode in your project directory:

```bash
cd /path/to/your/documents
opencode
```

Then invoke the skill:

```
@skill ripii-eaw
```

Follow the guided workflow to analyze your documents.

#### Using Custom Tools Directly

```
# Check rizzo-pii status
@tool rizzo-pii_status

# Anonymize a single file
@tool rizzo-pii_anonymizeFile
  filePath: "path/to/document.pdf"
  outputDir: ".ripii-output"

# Anonymize entire directory
@tool rizzo-pii_anonymizeDirectory
  dirPath: "path/to/documents"
  outputDir: ".ripii-output"
  fileTypes: [".txt", ".md", ".pdf"]

# Restore values and save to file
@tool rizzo-pii_restoreToFile
  inputFile: ".ripii-output/report_placeholder.md"
  dictionaryPath: ".ripii-output/dizionario_globale.json"
  outputFile: "report_final.md"
```

## Documentation

- **[Installation Guide](docs/INSTALLATION.md)** - Detailed installation instructions
- **[Technical Documentation](docs/TECHNICAL.md)** - Architecture and workflow details
- **[Usage Guide](docs/USAGE.md)** - Practical examples and use cases
- **[Architecture](docs/ARCHITECTURE.md)** - System design and security model

## Examples

See the [`examples/`](examples/) directory for:

- `example-contract-analysis.md` - Analyzing legal contracts
- `example-financial-documents.md` - Processing financial statements
- `example-medical-records.md` - Handling medical records (HIPAA/GDPR)

## Supported PII Categories

| Category | Description | Example |
|----------|-------------|---------|
| `FULLNAME` | Person names | Mario Rossi |
| `CF` | Codice Fiscale (IT tax code) | RSSMRA85H12F205Z |
| `PIVA` | Partita IVA (IT VAT number) | 12345678901 |
| `IBAN` | Bank account numbers | IT60X0542811101000000123456 |
| `EMAIL` | Email addresses | mario.rossi@email.com |
| `TELEPHONENUM` | Phone numbers | +39 333 1234567 |
| `STREET` | Street addresses | Via Garibaldi |
| `CITY` | City names | Milano |
| `ZIPCODE` | Postal codes | 20100 |
| `PROVINCE` | Province codes | MI |
| `DATE` | Dates | 15/03/1985 |
| `AMOUNT` | Monetary amounts | € 2.500,00 |
| `CREDITCARDNUMBER` | Credit card numbers | 4532 1234 5678 9012 |
| `TARGA` | Vehicle plates | AB123CD |
| `CATASTO` | Cadastral data | Foglio 12, part. 345 |
| `DOCID` | Document IDs | 1234/2024 |
| `ID_DOC` | ID documents | CA12345AB |
| `ORG` | Organizations | Edilnord S.r.l. |
| `GENDER` | Gender | Femmina |
| `AGE` | Age | 45 anni |
| `TIME` | Time | 15:30 |
| `BUILDINGNUM` | Building numbers | 24 |

## Security Model

RiPiiEAW implements a **privacy-first architecture**:

1. **Local Processing**: All PII detection happens locally on your machine
2. **No Data Leakage**: The LLM only sees anonymized placeholders
3. **Local Dictionary**: Mapping between placeholders and real values stays on your device
4. **Reversible Restoration**: Final report with real values is saved directly to file
5. **No API Calls for PII**: rizzo-pii runs entirely offline

### What the LLM Sees

```
DATI DEL CONTRIBUENTE
Cognome e nome  : [FULLNAME_1]
Codice fiscale  : [CF_1]
Denominazione   : [ORG_1]VALE SPA
Codice fiscale  : [PIVA_1]
```

### What the LLM Never Sees

```
DATI DEL CONTRIBUENTE
Cognome e nome  : GUGLIELMINO GIANMARCO
Codice fiscale  : GGLGMR94R25A522E
Denominazione   : AVVALE SPA
Codice fiscale  : 04113150967
```

## Limitations

- Model is optimized for Italian (other languages trained but not certified)
- Some tags may be fragmented (DATE, long numbers)
- Best results with well-structured documents
- Requires ~0.5GB RAM for model inference

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- [rizzo-pii](https://github.com/Rizzo-AI-Academy/rizzo-pii) by Simone Rizzo and Rizzo AI Academy
- [OpenCode](https://opencode.ai) for the extensible agent framework
- [mmBERT](https://huggingface.co/jhu-clsp/mmBERT-base) backbone model

## Citation

If you use RiPiiEAW in your research, please cite:

```bibtex
@software{RiPiiEAW2026,
  title = {RiPiiEAW: Privacy-First Document Analysis Workflow},
  author = {Your Name},
  year = {2026},
  url = {https://github.com/YOUR_USERNAME/RiPiiEAW}
}
```

## Support

- **Issues**: [GitHub Issues](https://github.com/YOUR_USERNAME/RiPiiEAW/issues)
- **Discussions**: [GitHub Discussions](https://github.com/YOUR_USERNAME/RiPiiEAW/discussions)
- **rizzo-pii**: [Original Project](https://github.com/Rizzo-AI-Academy/rizzo-pii)
