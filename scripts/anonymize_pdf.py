# -*- coding: utf-8 -*-
"""
Script per anonimizzare un PDF e salvare output + dizionario.
Parte del progetto RiPiiEAW.
"""
import sys
import json
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

SCRIPT_DIR = Path(__file__).resolve().parent
RIZZO_PII_DIR = Path(sys.argv[4]) if len(sys.argv) > 4 else Path.home() / "rizzo-pii"
sys.path.insert(0, str(RIZZO_PII_DIR / "src"))

import fitz
from app.anonymize_standalone import analyze

def main():
    if len(sys.argv) < 4:
        print(json.dumps({"error": "Uso: anonymize_pdf.py <pdf_path> <output_dir> [rizzo_pii_dir]"}))
        sys.exit(1)
    
    pdf_path = Path(sys.argv[1])
    output_dir = Path(sys.argv[2])
    output_dir.mkdir(parents=True, exist_ok=True)
    
    with fitz.open(str(pdf_path)) as doc:
        text = "\n".join(page.get_text() for page in doc)
    
    if not text.strip():
        print(json.dumps({"error": "PDF vuoto o non leggibile"}))
        sys.exit(1)
    
    result = analyze(text)
    
    base_name = pdf_path.stem
    anon_file = output_dir / f"{base_name}_anonimizzato.txt"
    anon_file.write_text(result["anonymized_text"], encoding="utf-8")
    
    dict_file = output_dir / f"{base_name}_dizionario.json"
    dict_file.write_text(json.dumps(result["mapping"], ensure_ascii=False, indent=2), encoding="utf-8")
    
    print(json.dumps({
        "success": True,
        "anonymizedFile": str(anon_file),
        "dictionaryFile": str(dict_file),
        "entities": result["n_entities"],
        "uniqueValues": result["n_unique"],
        "byLabel": result["by_label"],
        "message": "File anonimizzato. Il dizionario e salvato su file ma NON viene mostrato qui per privacy."
    }, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
