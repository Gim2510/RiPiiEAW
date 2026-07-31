# -*- coding: utf-8 -*-
"""
Script per ripristinare valori reali da un report anonimizzato.
Parte del progetto RiPiiEAW.
"""
import sys
import json
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

def main():
    if len(sys.argv) < 4:
        print(json.dumps({"error": "Uso: restore_report.py <input_file> <dictionary_file> <output_file>"}))
        sys.exit(1)
    
    input_file = Path(sys.argv[1])
    dict_file = Path(sys.argv[2])
    output_file = Path(sys.argv[3])
    
    text = input_file.read_text(encoding='utf-8')
    mapping = json.loads(dict_file.read_text(encoding='utf-8'))
    
    sorted_placeholders = sorted(mapping.keys(), key=len, reverse=True)
    
    for placeholder in sorted_placeholders:
        value = mapping[placeholder]
        text = text.replace(placeholder, value)
    
    output_file.parent.mkdir(parents=True, exist_ok=True)
    output_file.write_text(text, encoding='utf-8')
    
    print(json.dumps({
        "success": True,
        "outputFile": str(output_file),
        "replacements": len(sorted_placeholders),
        "message": f"Report ripristinato salvato in {output_file}. Il modello NON ha accesso ai dati reali."
    }, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
