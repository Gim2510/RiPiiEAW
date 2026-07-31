import { tool } from "@opencode-ai/plugin"
import fs from "fs/promises"
import path from "path"

const RIZZO_PII_DIR = process.env.RIZZO_PII_DIR || path.join(process.env.USERPROFILE || "~", "rizzo-pii")
const PYTHON_BIN = path.join(RIZZO_PII_DIR, ".venv", "Scripts", "python.exe")
const ANONYMIZE_SCRIPT = path.join(RIZZO_PII_DIR, "src", "app", "anonymize_standalone.py")

export const anonymize = tool({
  description: "Anonimizza testo con rizzo-pii (modello locale). Restituisce SOLO il testo anonimizzato. Il dizionario viene salvato su file ma NON restituito al modello per garantire privacy completa.",
  args: {
    text: tool.schema.string().describe("Testo da anonimizzare"),
    outputDir: tool.schema.string().optional().describe("Directory dove salvare il dizionario (default: .rizzo-pii-output)"),
    dictionaryName: tool.schema.string().optional().describe("Nome del file dizionario (default: dizionario.json)"),
  },
  async execute(args, context) {
    try {
      const outputDir = args.outputDir || path.join(context.worktree, ".rizzo-pii-output")
      await fs.mkdir(outputDir, { recursive: true })
      
      const result = await Bun.$`${PYTHON_BIN} ${ANONYMIZE_SCRIPT} ${args.text}`.text()
      const parsed = JSON.parse(result.trim())
      
      if (parsed.error) {
        return { success: false, error: parsed.error }
      }
      
      // Salva dizionario su file (NON restituito al modello)
      const dictName = args.dictionaryName || "dizionario.json"
      const dictPath = path.join(outputDir, dictName)
      await fs.writeFile(dictPath, JSON.stringify(parsed.mapping, null, 2), "utf-8")
      
      // Restituisce SOLO il testo anonimizzato e statistiche (NO mapping)
      return {
        success: true,
        anonymizedText: parsed.anonymized_text,
        dictionaryFile: dictPath,
        entities: parsed.n_entities,
        uniqueValues: parsed.n_unique,
        byLabel: parsed.by_label,
        bySource: parsed.by_source,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  },
})

export const anonymizeFile = tool({
  description: "Anonimizza un file (testo o PDF) con rizzo-pii. Salva output e dizionario su file. Il modello vede SOLO il testo anonimizzato, mai i dati reali.",
  args: {
    filePath: tool.schema.string().describe("Percorso al file da anonimizzare"),
    outputDir: tool.schema.string().optional().describe("Directory output (default: .rizzo-pii-output)"),
  },
  async execute(args, context) {
    const inputPath = path.resolve(args.filePath)
    const outputDir = args.outputDir || path.join(context.worktree, ".rizzo-pii-output")
    
    try {
      await fs.mkdir(outputDir, { recursive: true })
      
      const stat = await fs.stat(inputPath)
      if (!stat.isFile()) {
        return { success: false, error: "Il percorso non è un file" }
      }
      
      const ext = path.extname(inputPath).toLowerCase()
      let text = ""
      
      if (ext === ".pdf") {
        // Per PDF, usa PyMuPDF per estrarre testo
        const extractScript = `
import fitz
import sys
with fitz.open(sys.argv[1]) as doc:
    print("\\n".join(page.get_text() for page in doc))
`
        const extractResult = await Bun.$`${PYTHON_BIN} -c ${extractScript} ${inputPath}`.text()
        text = extractResult.trim()
      } else {
        text = await fs.readFile(inputPath, "utf-8")
      }
      
      if (!text.trim()) {
        return { success: false, error: "File vuoto o non leggibile" }
      }
      
      // Anonimizza
      const anonymizeResult = await Bun.$`${PYTHON_BIN} ${ANONYMIZE_SCRIPT} ${text}`.text()
      const parsed = JSON.parse(anonymizeResult.trim())
      
      if (parsed.error) {
        return { success: false, error: parsed.error }
      }
      
      // Salva output
      const baseName = path.basename(inputPath, path.extname(inputPath))
      const anonFilePath = path.join(outputDir, `${baseName}_anonimizzato.txt`)
      const dictFilePath = path.join(outputDir, `${baseName}_dizionario.json`)
      
      await fs.writeFile(anonFilePath, parsed.anonymized_text, "utf-8")
      await fs.writeFile(dictFilePath, JSON.stringify(parsed.mapping, null, 2), "utf-8")
      
      // Restituisce SOLO i percorsi e statistiche (NO mapping, NO testo anonimizzato)
      return {
        success: true,
        anonymizedFile: anonFilePath,
        dictionaryFile: dictFilePath,
        entities: parsed.n_entities,
        uniqueValues: parsed.n_unique,
        message: `File anonimizzato. Usa @read su ${anonFilePath} per vedere il contenuto anonimizzato.`,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  },
})

export const anonymizeDirectory = tool({
  description: "Anonimizza tutti i file di testo/PDF in una directory. Salva output e dizionari su file. Il modello vede SOLO i percorsi dei file anonimizzati.",
  args: {
    dirPath: tool.schema.string().describe("Percorso alla directory da anonimizzare"),
    outputDir: tool.schema.string().optional().describe("Directory output (default: .rizzo-pii-output)"),
    fileTypes: tool.schema.array(tool.schema.string()).optional().describe("Estensioni file da processare (default: ['.txt', '.md', '.pdf'])"),
  },
  async execute(args, context) {
    const inputDir = path.resolve(args.dirPath)
    const outputDir = args.outputDir || path.join(context.worktree, ".rizzo-pii-output")
    const allowedExtensions = args.fileTypes || [".txt", ".md", ".pdf"]
    
    try {
      await fs.mkdir(outputDir, { recursive: true })
      
      const stat = await fs.stat(inputDir)
      if (!stat.isDirectory()) {
        return { success: false, error: "Il percorso non è una directory" }
      }
      
      // Trova tutti i file
      const files = await fs.readdir(inputDir, { recursive: true })
      const filesToProcess: string[] = []
      
      for (const file of files) {
        const filePath = path.join(inputDir, file)
        const fileStat = await fs.stat(filePath)
        if (fileStat.isFile()) {
          const ext = path.extname(file).toLowerCase()
          if (allowedExtensions.includes(ext)) {
            filesToProcess.push(filePath)
          }
        }
      }
      
      if (filesToProcess.length === 0) {
        return { success: false, error: "Nessun file trovato da processare" }
      }
      
      const results = []
      const globalMapping: Record<string, string> = {}
      
      for (const filePath of filesToProcess) {
        try {
          const ext = path.extname(filePath).toLowerCase()
          let text = ""
          
          if (ext === ".pdf") {
            const extractScript = `
import fitz
import sys
with fitz.open(sys.argv[1]) as doc:
    print("\\n".join(page.get_text() for page in doc))
`
            const extractResult = await Bun.$`${PYTHON_BIN} -c ${extractScript} ${filePath}`.text()
            text = extractResult.trim()
          } else {
            text = await fs.readFile(filePath, "utf-8")
          }
          
          if (!text.trim()) {
            results.push({ file: filePath, error: "File vuoto" })
            continue
          }
          
          // Anonimizza
          const anonymizeResult = await Bun.$`${PYTHON_BIN} ${ANONYMIZE_SCRIPT} ${text}`.text()
          const parsed = JSON.parse(anonymizeResult.trim())
          
          if (parsed.error) {
            results.push({ file: filePath, error: parsed.error })
            continue
          }
          
          // Salva output
          const baseName = path.basename(filePath, path.extname(filePath))
          const anonFilePath = path.join(outputDir, `${baseName}_anonimizzato.txt`)
          
          await fs.writeFile(anonFilePath, parsed.anonymized_text, "utf-8")
          
          // Merge mapping globale
          Object.assign(globalMapping, parsed.mapping)
          
          results.push({
            file: filePath,
            anonymizedFile: anonFilePath,
            entities: parsed.n_entities,
            uniqueValues: parsed.n_unique,
          })
        } catch (error) {
          results.push({
            file: filePath,
            error: error instanceof Error ? error.message : String(error),
          })
        }
      }
      
      // Salva dizionario globale
      const dictPath = path.join(outputDir, "dizionario_globale.json")
      await fs.writeFile(dictPath, JSON.stringify(globalMapping, null, 2), "utf-8")
      
      // Restituisce SOLO i percorsi e statistiche (NO mapping)
      return {
        success: true,
        processed: results.length,
        outputDir,
        dictionaryFile: dictPath,
        totalEntities: Object.keys(globalMapping).length,
        files: results,
        message: `Directory anonimizzata. Usa @read sui file in ${outputDir} per vedere i contenuti anonimizzati.`,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  },
})

export const restoreToFile = tool({
  description: "Ripristina valori reali in un testo anonimizzato e salva il risultato su file. Il modello NON vede mai i dati reali ripristinati. Utile per generare report finali con dati reali senza esporli al modello.",
  args: {
    inputText: tool.schema.string().optional().describe("Testo con placeholder da ripristinare (alternativo a inputFile)"),
    inputFile: tool.schema.string().optional().describe("Percorso al file con testo anonimizzato (alternativo a inputText)"),
    dictionaryPath: tool.schema.string().describe("Percorso al file dizionario.json"),
    outputFile: tool.schema.string().describe("Percorso dove salvare il file ripristinato"),
  },
  async execute(args) {
    try {
      // Leggi input
      let text = ""
      if (args.inputFile) {
        text = await fs.readFile(args.inputFile, "utf-8")
      } else if (args.inputText) {
        text = args.inputText
      } else {
        return { success: false, error: "Devi specificare inputText o inputFile" }
      }
      
      // Leggi dizionario
      const dictContent = await fs.readFile(args.dictionaryPath, "utf-8")
      const mapping: Record<string, string> = JSON.parse(dictContent)
      
      let restoredText = text
      
      // Sostituisci placeholder più lunghi prima per evitare collisioni
      const sortedPlaceholders = Object.keys(mapping).sort((a, b) => b.length - a.length)
      
      for (const placeholder of sortedPlaceholders) {
        const value = mapping[placeholder]
        const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const regex = new RegExp(escapedPlaceholder, "g")
        restoredText = restoredText.replace(regex, value)
      }
      
      // Salva su file (NON restituisce il testo al modello)
      await fs.writeFile(args.outputFile, restoredText, "utf-8")
      
      return {
        success: true,
        outputFile: args.outputFile,
        replacements: sortedPlaceholders.length,
        message: `File ripristinato salvato in ${args.outputFile}. Il modello non ha accesso ai dati reali.`,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  },
})

export const status = tool({
  description: "Verifica se rizzo-pii è installato e il modello è disponibile.",
  args: {},
  async execute() {
    try {
      // Verifica che Python esista
      await fs.access(PYTHON_BIN)
      
      // Verifica che lo script esista
      await fs.access(ANONYMIZE_SCRIPT)
      
      // Verifica che il modello esista
      const modelDir = path.join(RIZZO_PII_DIR, "models", "rizzo-pii-0.3B-v1.2.0")
      await fs.access(modelDir)
      
      return {
        status: "ready",
        python: PYTHON_BIN,
        script: ANONYMIZE_SCRIPT,
        model: modelDir,
        message: "rizzo-pii è pronto per l'uso locale",
      }
    } catch (error) {
      return {
        status: "not_ready",
        error: error instanceof Error ? error.message : String(error),
        message: "rizzo-pii non è configurato correttamente. Verifica l'installazione.",
        setup: {
          python: PYTHON_BIN,
          script: ANONYMIZE_SCRIPT,
          rizzoDir: RIZZO_PII_DIR,
        },
      }
    }
  },
})
