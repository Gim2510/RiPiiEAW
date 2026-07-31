# Installation Guide

Complete installation instructions for RiPiiEAW.

## Prerequisites

Before installing RiPiiEAW, ensure you have:

- **Python 3.11+** installed
- **Git** installed
- **OpenCode** installed (`npm install -g opencode-ai`)
- **~2GB** free disk space
- **~0.5GB** available RAM for model inference

### Verify Prerequisites

**Windows (PowerShell)**:
```powershell
python --version    # Should be 3.11+
git --version       # Should be installed
opencode --version  # Should be installed
```

**Linux/macOS (Bash)**:
```bash
python3 --version   # Should be 3.11+
git --version       # Should be installed
opencode --version  # Should be installed
```

## Installation Steps

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/RiPiiEAW.git
cd RiPiiEAW
```

### Step 2: Run Setup Script

#### Windows (PowerShell)

```powershell
.\scripts\setup.ps1
```

#### Linux/macOS (Bash)

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

The setup script will:
1. Clone rizzo-pii repository
2. Create Python virtual environment
3. Install dependencies (PyTorch CPU, transformers, etc.)
4. Download trained PII model from HuggingFace
5. Verify installation

### Step 3: Configure OpenCode

Copy custom tools and skills to OpenCode directories:

**Windows (PowerShell)**:
```powershell
# Copy custom tool
copy tools\rizzo-pii.ts $env:USERPROFILE\.config\opencode\tools\

# Copy skill
xcopy /E /I skills\ripii-eaw $env:USERPROFILE\.config\opencode\skills\ripii-eaw
```

**Linux/macOS (Bash)**:
```bash
# Copy custom tool
cp tools/rizzo-pii.ts ~/.config/opencode/tools/

# Copy skill
cp -r skills/ripii-eaw ~/.config/opencode/skills/ripii-eaw
```

### Step 4: Verify Installation

Start OpenCode and check status:

```bash
opencode
```

Then run:
```
@tool rizzo-pii_status
```

Expected output:
```json
{
  "status": "ready",
  "python": "...",
  "script": "...",
  "model": "...",
  "message": "rizzo-pii è pronto per l'uso locale"
}
```

## Manual Installation

If you prefer manual installation:

### 1. Clone rizzo-pii

```bash
cd ~
git clone https://github.com/Rizzo-AI-Academy/rizzo-pii.git
cd rizzo-pii
```

### 2. Create Virtual Environment

**Windows**:
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**Linux/macOS**:
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
# Install PyTorch CPU
pip install torch --index-url https://download.pytorch.org/whl/cpu

# Install other dependencies
pip install transformers accelerate numpy huggingface_hub pymupdf
```

### 4. Download Trained Model

```bash
python -c "from huggingface_hub import snapshot_download; snapshot_download('rizzoaiacademy/rizzo-pii-0.3B', local_dir='models/rizzo-pii-0.3B-v1.2.0')"
```

### 5. Test Model

```bash
python src/app/anonymize_standalone.py "Test: nome@example.com, CF: ABCXYZ80A01H501Z"
```

Expected output: JSON with anonymized text and mapping.

## Configuration

### Environment Variables

Optional environment variables:

```bash
# Custom rizzo-pii installation path
RIZZO_PII_DIR=/path/to/rizzo-pii

# Enable debug logging
RIZZO_PII_DEBUG=1
```

**Windows (PowerShell)**:
```powershell
$env:RIZZO_PII_DIR = "C:\custom\path\to\rizzo-pii"
$env:RIZZO_PII_DEBUG = "1"
```

**Linux/macOS**:
```bash
export RIZZO_PII_DIR="/custom/path/to/rizzo-pii"
export RIZZO_PII_DEBUG=1
```

### OpenCode Configuration

No additional OpenCode configuration needed. The custom tools and skills are automatically discovered.

## GPU Support (Optional)

For faster inference with NVIDIA GPU:

```bash
# Install PyTorch with CUDA support
pip install torch --index-url https://download.pytorch.org/whl/cu118
```

Note: CPU inference is sufficient for most use cases (~100ms per chunk).

## Troubleshooting

### Issue: "Modello non trovato"

**Cause**: Trained model not downloaded

**Solution**:
```bash
cd ~/rizzo-pii
python -c "from huggingface_hub import snapshot_download; snapshot_download('rizzoaiacademy/rizzo-pii-0.3B', local_dir='models/rizzo-pii-0.3B-v1.2.0')"
```

### Issue: "classifier.weight MISSING"

**Cause**: Using backbone model instead of trained PII model

**Solution**: Download the trained model as shown above.

### Issue: "tool rizzo-pii_* not found"

**Cause**: Custom tool not copied to OpenCode directory

**Solution**:
```bash
# Windows
copy tools\rizzo-pii.ts $env:USERPROFILE\.config\opencode\tools\

# Linux/macOS
cp tools/rizzo-pii.ts ~/.config/opencode/tools/
```

### Issue: Out of Memory

**Cause**: Large document

**Solution**: Documents are automatically chunked. If still failing, reduce chunk size in `anonymize_standalone.py`.

### Issue: Permission Denied

**Cause**: Script not executable

**Solution**:
```bash
chmod +x scripts/setup.sh
```

## Uninstallation

To remove RiPiiEAW:

```bash
# Remove OpenCode integration
rm ~/.config/opencode/tools/rizzo-pii.ts
rm -rf ~/.config/opencode/skills/ripii-eaw

# Remove rizzo-pii
rm -rf ~/rizzo-pii

# Remove RiPiiEAW
rm -rf ~/RiPiiEAW
```

## Next Steps

After successful installation:

1. Read [USAGE.md](USAGE.md) for practical examples
2. Read [TECHNICAL.md](TECHNICAL.md) for architecture details
3. Try the [examples](../examples/) to see RiPiiEAW in action

## Support

- **Issues**: [GitHub Issues](https://github.com/YOUR_USERNAME/RiPiiEAW/issues)
- **Discussions**: [GitHub Discussions](https://github.com/YOUR_USERNAME/RiPiiEAW/discussions)
- **rizzo-pii**: [Original Project](https://github.com/Rizzo-AI-Academy/rizzo-pii)
