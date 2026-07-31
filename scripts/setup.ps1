# RiPiiEAW Setup Script (Windows PowerShell)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RiPiiEAW Setup - Windows" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Stop"

# Configuration
$RizzoPiiDir = "$env:USERPROFILE\rizzo-pii"
$ModelDir = "$RizzoPiiDir\models\rizzo-pii-0.3B-v1.2.0"
$VenvDir = "$RizzoPiiDir\.venv"
$PythonBin = "$VenvDir\Scripts\python.exe"

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

try {
    $pythonVersion = python --version 2>&1
    Write-Host "  Python: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Python not found. Please install Python 3.11+" -ForegroundColor Red
    exit 1
}

try {
    $gitVersion = git --version 2>&1
    Write-Host "  Git: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Git not found. Please install Git" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 1: Clone rizzo-pii
Write-Host "Step 1: Cloning rizzo-pii repository..." -ForegroundColor Yellow

if (Test-Path $RizzoPiiDir) {
    Write-Host "  rizzo-pii already exists at $RizzoPiiDir" -ForegroundColor Yellow
    $overwrite = Read-Host "  Overwrite? (y/N)"
    if ($overwrite -ne "y") {
        Write-Host "  Skipping clone..." -ForegroundColor Yellow
    } else {
        Remove-Item -Recurse -Force $RizzoPiiDir
        git clone https://github.com/Rizzo-AI-Academy/rizzo-pii.git $RizzoPiiDir
    }
} else {
    git clone https://github.com/Rizzo-AI-Academy/rizzo-pii.git $RizzoPiiDir
}

Write-Host "  Done!" -ForegroundColor Green
Write-Host ""

# Step 2: Create virtual environment
Write-Host "Step 2: Creating Python virtual environment..." -ForegroundColor Yellow

if (-not (Test-Path $VenvDir)) {
    python -m venv $VenvDir
    Write-Host "  Virtual environment created" -ForegroundColor Green
} else {
    Write-Host "  Virtual environment already exists" -ForegroundColor Yellow
}

Write-Host ""

# Step 3: Install dependencies
Write-Host "Step 3: Installing dependencies..." -ForegroundColor Yellow

& $PythonBin -m pip install --upgrade pip --quiet

Write-Host "  Installing PyTorch (CPU)..." -ForegroundColor Cyan
& $PythonBin -m pip install torch --index-url https://download.pytorch.org/whl/cpu --quiet

Write-Host "  Installing transformers and other dependencies..." -ForegroundColor Cyan
& $PythonBin -m pip install transformers accelerate numpy huggingface_hub pymupdf --quiet

Write-Host "  Dependencies installed!" -ForegroundColor Green
Write-Host ""

# Step 4: Download model
Write-Host "Step 4: Downloading trained PII model..." -ForegroundColor Yellow

if (-not (Test-Path $ModelDir)) {
    New-Item -ItemType Directory -Force -Path $ModelDir | Out-Null
    & $PythonBin -c "from huggingface_hub import snapshot_download; snapshot_download('rizzoaiacademy/rizzo-pii-0.3B', local_dir='$ModelDir')"
    Write-Host "  Model downloaded!" -ForegroundColor Green
} else {
    Write-Host "  Model already exists" -ForegroundColor Yellow
}

Write-Host ""

# Step 5: Test installation
Write-Host "Step 5: Testing installation..." -ForegroundColor Yellow

$testResult = & $PythonBin -c "
import sys
sys.path.insert(0, '$RizzoPiiDir/src')
from app.anonymize_standalone import analyze
result = analyze('Test: nome@example.com')
print('OK' if result['n_entities'] > 0 else 'FAIL')
"

if ($testResult -eq "OK") {
    Write-Host "  Installation successful!" -ForegroundColor Green
} else {
    Write-Host "  WARNING: Test failed. Please check the installation." -ForegroundColor Yellow
}

Write-Host ""

# Step 6: Configure OpenCode
Write-Host "Step 6: Configuring OpenCode..." -ForegroundColor Yellow

$OpenCodeToolsDir = "$env:USERPROFILE\.config\opencode\tools"
$OpenCodeSkillsDir = "$env:USERPROFILE\.config\opencode\skills\ripii-eaw"

if (-not (Test-Path $OpenCodeToolsDir)) {
    New-Item -ItemType Directory -Force -Path $OpenCodeToolsDir | Out-Null
}

if (-not (Test-Path $OpenCodeSkillsDir)) {
    New-Item -ItemType Directory -Force -Path $OpenCodeSkillsDir | Out-Null
}

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = Split-Path -Parent $ScriptDir

Copy-Item "$ProjectDir\tools\rizzo-pii.ts" "$OpenCodeToolsDir\rizzo-pii.ts" -Force
Copy-Item "$ProjectDir\skills\ripii-eaw\SKILL.md" "$OpenCodeSkillsDir\SKILL.md" -Force

Write-Host "  Custom tool copied to $OpenCodeToolsDir" -ForegroundColor Green
Write-Host "  Skill copied to $OpenCodeSkillsDir" -ForegroundColor Green
Write-Host ""

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Restart OpenCode to load the new tools" -ForegroundColor White
Write-Host "  2. Test with: @tool rizzo-pii_status" -ForegroundColor White
Write-Host "  3. Try the skill: @skill ripii-eaw" -ForegroundColor White
Write-Host ""
Write-Host "For more information, see:" -ForegroundColor Yellow
Write-Host "  - docs/INSTALLATION.md" -ForegroundColor White
Write-Host "  - docs/USAGE.md" -ForegroundColor White
Write-Host "  - docs/TECHNICAL.md" -ForegroundColor White
Write-Host ""
