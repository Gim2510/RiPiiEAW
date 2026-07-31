#!/bin/bash

echo "========================================"
echo "  RiPiiEAW Setup - Linux/macOS"
echo "========================================"
echo ""

set -e

# Configuration
RIZZO_PII_DIR="$HOME/rizzo-pii"
MODEL_DIR="$RIZZO_PII_DIR/models/rizzo-pii-0.3B-v1.2.0"
VENV_DIR="$RIZZO_PII_DIR/.venv"
PYTHON_BIN="$VENV_DIR/bin/python"

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v python3 &> /dev/null; then
    echo "  ERROR: Python 3 not found. Please install Python 3.11+"
    exit 1
fi

PYTHON_VERSION=$(python3 --version)
echo "  Python: $PYTHON_VERSION"

if ! command -v git &> /dev/null; then
    echo "  ERROR: Git not found. Please install Git"
    exit 1
fi

GIT_VERSION=$(git --version)
echo "  Git: $GIT_VERSION"

echo ""

# Step 1: Clone rizzo-pii
echo "Step 1: Cloning rizzo-pii repository..."

if [ -d "$RIZZO_PII_DIR" ]; then
    echo "  rizzo-pii already exists at $RIZZO_PII_DIR"
    read -p "  Overwrite? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        rm -rf "$RIZZO_PII_DIR"
        git clone https://github.com/Rizzo-AI-Academy/rizzo-pii.git "$RIZZO_PII_DIR"
    else
        echo "  Skipping clone..."
    fi
else
    git clone https://github.com/Rizzo-AI-Academy/rizzo-pii.git "$RIZZO_PII_DIR"
fi

echo "  Done!"
echo ""

# Step 2: Create virtual environment
echo "Step 2: Creating Python virtual environment..."

if [ ! -d "$VENV_DIR" ]; then
    python3 -m venv "$VENV_DIR"
    echo "  Virtual environment created"
else
    echo "  Virtual environment already exists"
fi

echo ""

# Step 3: Install dependencies
echo "Step 3: Installing dependencies..."

"$PYTHON_BIN" -m pip install --upgrade pip --quiet

echo "  Installing PyTorch (CPU)..."
"$PYTHON_BIN" -m pip install torch --index-url https://download.pytorch.org/whl/cpu --quiet

echo "  Installing transformers and other dependencies..."
"$PYTHON_BIN" -m pip install transformers accelerate numpy huggingface_hub pymupdf --quiet

echo "  Dependencies installed!"
echo ""

# Step 4: Download model
echo "Step 4: Downloading trained PII model..."

if [ ! -d "$MODEL_DIR" ]; then
    mkdir -p "$MODEL_DIR"
    "$PYTHON_BIN" -c "from huggingface_hub import snapshot_download; snapshot_download('rizzoaiacademy/rizzo-pii-0.3B', local_dir='$MODEL_DIR')"
    echo "  Model downloaded!"
else
    echo "  Model already exists"
fi

echo ""

# Step 5: Test installation
echo "Step 5: Testing installation..."

TEST_RESULT=$("$PYTHON_BIN" -c "
import sys
sys.path.insert(0, '$RIZZO_PII_DIR/src')
from app.anonymize_standalone import analyze
result = analyze('Test: nome@example.com')
print('OK' if result['n_entities'] > 0 else 'FAIL')
")

if [ "$TEST_RESULT" = "OK" ]; then
    echo "  Installation successful!"
else
    echo "  WARNING: Test failed. Please check the installation."
fi

echo ""

# Step 6: Configure OpenCode
echo "Step 6: Configuring OpenCode..."

OPENCODE_TOOLS_DIR="$HOME/.config/opencode/tools"
OPENCODE_SKILLS_DIR="$HOME/.config/opencode/skills/ripii-eaw"

mkdir -p "$OPENCODE_TOOLS_DIR"
mkdir -p "$OPENCODE_SKILLS_DIR"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cp "$PROJECT_DIR/tools/rizzo-pii.ts" "$OPENCODE_TOOLS_DIR/rizzo-pii.ts"
cp "$PROJECT_DIR/skills/ripii-eaw/SKILL.md" "$OPENCODE_SKILLS_DIR/SKILL.md"

echo "  Custom tool copied to $OPENCODE_TOOLS_DIR"
echo "  Skill copied to $OPENCODE_SKILLS_DIR"
echo ""

# Summary
echo "========================================"
echo "  Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "  1. Restart OpenCode to load the new tools"
echo "  2. Test with: @tool rizzo-pii_status"
echo "  3. Try the skill: @skill ripii-eaw"
echo ""
echo "For more information, see:"
echo "  - docs/INSTALLATION.md"
echo "  - docs/USAGE.md"
echo "  - docs/TECHNICAL.md"
echo ""
