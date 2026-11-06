#!/usr/bin/env swift
// Offline diagnostics only. Never emits extracted/OCR text or identifiers.
import Foundation
import PDFKit
import Vision
import AppKit
import CryptoKit

let cpfPattern = #"(?<!\d)(?:\d[.\s-]*){10}\d(?!\d)"#

func barcodeRegions(_ image: CGImage) throws -> [[String: Double]] {
    let request = VNDetectBarcodesRequest()
    try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
    return (request.results ?? []).map { result in
        let box = result.boundingBox
        return ["x": box.minX, "y": box.minY, "width": box.width, "height": box.height]
    }
}

func visualSignatureRegions(_ image: CGImage) throws -> [[String: Double]] {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["pt-BR", "en-US"]
    try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
    var output: [[String: Double]] = []
    for observation in request.results ?? [] {
        let line = observation.topCandidates(1).first?.string ?? ""
        let signed = count(#"\bassinad[oa]\b|:\s*\d{5,10}\s*$"#, in: line) > 0
        let box = observation.boundingBox
        guard signed && box.maxY < 0.55 else { continue }
        let y: Double = max(0, Double(box.minY)-0.045)
        let top: Double = min(1, Double(box.maxY)+0.035)
        output.append(["x":0,"y":y,"width":1,"height":top-y])
    }
    return output
}

func count(_ pattern: String, in value: String) -> Int {
    guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return 0 }
    return regex.numberOfMatches(in: value, range: NSRange(value.startIndex..., in: value))
}

func validCPF(_ raw: String) -> Bool {
    let digits = raw.compactMap { $0.wholeNumberValue }
    if digits.count != 11 || Set(digits).count == 1 { return false }
    for length in [9, 10] {
        let sum = digits.prefix(length).enumerated().reduce(0) { $0 + $1.element * (length + 1 - $1.offset) }
        let remainder = (sum * 10) % 11
        if (remainder == 10 ? 0 : remainder) != digits[length] { return false }
    }
    return true
}

func countCPF(_ text: String) -> Int {
    guard let regex = try? NSRegularExpression(pattern: cpfPattern) else { return 0 }
    let matches = regex.matches(in: text, range: NSRange(text.startIndex..., in: text))
    return matches.filter { match in
        guard let range = Range(match.range, in: text) else { return false }
        return validCPF(String(text[range]))
    }.count
}

func recognize(_ page: PDFPage, extendedPrivacy: Bool) throws -> (String, [[String: Any]], [[String: Any]]) {
    let bounds = page.bounds(for: .mediaBox)
    let scale = min(1800 / max(bounds.width, bounds.height), 3)
    let image = page.thumbnail(of: NSSize(width: bounds.width * scale, height: bounds.height * scale), for: .mediaBox)
    guard let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return ("", [], []) }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = ["pt-BR", "en-US"]
    try VNImageRequestHandler(cgImage: cgImage, options: [:]).perform([request])
    let observations = request.results ?? []
    let text = observations.compactMap { $0.topCandidates(1).first?.string }.joined(separator: "\n")
    var indexed: [(NSRange, VNRecognizedTextObservation)] = []
    var offset = 0
    for observation in observations {
        let line = observation.topCandidates(1).first?.string ?? ""
        indexed.append((NSRange(location: offset, length: (line as NSString).length), observation))
        offset += (line as NSString).length + 1
    }
    var boxes: [[String: Any]] = []
    if let regex = try? NSRegularExpression(pattern: cpfPattern) {
        for match in regex.matches(in: text, range: NSRange(text.startIndex..., in: text)) {
            guard let range = Range(match.range, in: text), validCPF(String(text[range])) else { continue }
            let selected = indexed.filter { NSIntersectionRange($0.0, match.range).length > 0 }.map { $0.1.boundingBox }
            guard let first = selected.first else { continue }
            let box = selected.dropFirst().reduce(first) { $0.union($1) }
            boxes.append(["x": bounds.minX + box.minX * bounds.width, "y": bounds.minY + box.minY * bounds.height,
                          "width": box.width * bounds.width, "height": box.height * bounds.height,
                          "origem": "ocr-inclui-quebra-de-linha", "rotacao": page.rotation])
        }
    }
    var privacy: [[String: Any]] = []
    if extendedPrivacy {
        let lines = observations.sorted { $0.boundingBox.midY > $1.boundingBox.midY }
        var included = Set<Int>()
        for (index, observation) in lines.enumerated() {
            let line = observation.topCandidates(1).first?.string ?? ""
            let identity = count(#"\b(?:RG|C[I1])\s*[:.º°n\d]|identidade|registro geral"#, in: line) > 0
            let address = count(#"\b(?:residentes?|domiciliad[oa]s?|residencial|residência)\b"#, in: line) > 0
            if identity || address {
                included.insert(index)
                if address {
                    // Qualification addresses may wrap. These extra lines are
                    // retained from the consultation copy pending human review.
                    for next in (index + 1)..<min(lines.count, index + 3) { included.insert(next) }
                }
            }
        }
        privacy = included.sorted().map { index in
            let box = lines[index].boundingBox
            return ["x": bounds.minX + box.minX * bounds.width, "y": bounds.minY + box.minY * bounds.height,
                    "width": box.width * bounds.width, "height": box.height * bounds.height,
                    "origem": "ocr-trecho-identidade-ou-residencia", "rotacao": page.rotation]
        }
    }
    for observation in observations {
        let line = observation.topCandidates(1).first?.string ?? ""
        let signed = count(#"\bassinad[oa]\b|:\s*\d{5,10}\s*$"#, in: line) > 0
        if signed && observation.boundingBox.maxY < 0.55 {
            let y = max(bounds.minY, bounds.minY + observation.boundingBox.minY * bounds.height - 35)
            let top = min(bounds.maxY, bounds.minY + observation.boundingBox.maxY * bounds.height + 25)
            privacy.append(["x": bounds.minX, "y": y, "width": bounds.width, "height": top-y,
                            "origem": "faixa-assinatura-visual", "rotacao": page.rotation])
        }
    }
    return (text, boxes, privacy)
}

func audit(_ url: URL, useOCR: Bool, forceOCR: Bool) throws -> [String: Any] {
    let data = try Data(contentsOf: url)
    guard let document = PDFDocument(data: data), let cg = CGPDFDocument(url as CFURL) else {
        throw NSError(domain: "FluirAudit", code: 1)
    }
    var texts: [String] = [], searchable = 0, ocrPages = 0, ocrFailures = 0
    var ocrErrorCodes = Set<String>()
    var boxes: [[String: Any]] = []
    var privacy: [[String: Any]] = []
    for index in 0..<document.pageCount {
        guard let page = document.page(at: index) else { continue }
        let extracted = page.string ?? ""
        if extracted.filter({ !$0.isWhitespace }).count >= 40 && !forceOCR {
            searchable += 1
            texts.append(extracted)
            if let regex = try? NSRegularExpression(pattern: cpfPattern) {
                for match in regex.matches(in: extracted, range: NSRange(extracted.startIndex..., in: extracted)) {
                    guard let range = Range(match.range, in: extracted), validCPF(String(extracted[range])),
                          let selection = page.selection(for: match.range) else { continue }
                    let box = selection.bounds(for: page)
                    let lower = extracted.index(range.lowerBound, offsetBy: -80, limitedBy: extracted.startIndex) ?? extracted.startIndex
                    let upper = extracted.index(range.upperBound, offsetBy: 80, limitedBy: extracted.endIndex) ?? extracted.endIndex
                    boxes.append(["pagina": index + 1, "x": box.minX, "y": box.minY, "width": box.width, "height": box.height,
                                  "origem": "texto-nativo", "rotacao": page.rotation,
                                  "rotulo_cpf_proximo": String(extracted[lower..<upper]).localizedCaseInsensitiveContains("cpf")])
                }
            }
        } else if useOCR {
            do {
                let sensitiveQualification = ["ata-eletiva-", "termo-de-fomento", "plano-de-trabalho"].contains { url.lastPathComponent.hasPrefix($0) }
                let recognized = try recognize(page, extendedPrivacy: sensitiveQualification)
                texts.append(recognized.0)
                boxes.append(contentsOf: recognized.1.map { item in var box = item; box["pagina"] = index + 1; return box })
                privacy.append(contentsOf: recognized.2.map { item in var box = item; box["pagina"] = index + 1; return box })
                ocrPages += 1
            }
            catch {
                let native = error as NSError
                ocrErrorCodes.insert("\(native.domain):\(native.code)")
                ocrFailures += 1; texts.append(extracted)
            }
        } else { texts.append(extracted) }
    }
    let text = texts.joined(separator: "\n")
    var tagged = false, marked = false, language = "ausente"
    if let catalog = cg.catalog {
        var structure: CGPDFDictionaryRef?
        tagged = CGPDFDictionaryGetDictionary(catalog, "StructTreeRoot", &structure)
        var markInfo: CGPDFDictionaryRef?
        if CGPDFDictionaryGetDictionary(catalog, "MarkInfo", &markInfo), let markInfo {
            var value = false
            if CGPDFDictionaryGetBoolean(markInfo, "Marked", &value) { marked = value }
        }
        var lang: CGPDFStringRef?
        if CGPDFDictionaryGetString(catalog, "Lang", &lang), let lang,
           let string = CGPDFStringCopyTextString(lang) { language = string as String }
    }
    // Flags are triage signals, not a publication decision or a legal opinion.
    var flags: [String] = []
    let cpf = countCPF(text)
    if cpf > 0 { flags.append("identificador-cpf-validavel") }
    if count(#"\b(?:RG|identidade|registro geral)\b"#, in: text) > 0 { flags.append("referencia-identidade") }
    if count(#"\b(?:residente|domiciliad[oa]|residencial|residência)\b"#, in: text) > 0 { flags.append("possivel-endereco-residencial") }
    if count(#"\b(?:assinad[oa]|assinatura|signatári[oa])\b"#, in: text) > 0 { flags.append("referencia-assinatura") }
    if count(#"\b(?:crianças?|adolescentes?|menores|alunos?|beneficiários?)\b"#, in: text) > 0 { flags.append("referencia-publico-atendido") }
    if count(#"\b(?:foto|fotografia|imagem)\b"#, in: text) > 0 { flags.append("referencia-imagens") }
    if document.isEncrypted { flags.append("pdf-criptografado") }
    let instrument = count(#"\b(?:termo de fomento|termo de colaboração|acordo de cooperação|convênio)\b"#, in: text)
    return [
        "arquivo": url.lastPathComponent, "sha256": SHA256.hash(data: data).map { String(format:"%02x",$0) }.joined(),
        "bytes": data.count, "paginas": document.pageCount, "paginas_texto_selecionavel": searchable,
        "paginas_ocr": ocrPages, "falhas_ocr": ocrFailures, "caracteres_diagnostico": text.count,
        "struct_tree": tagged, "marked": marked, "idioma": language,
        "cpf_validaveis_ocorrencias": cpf, "alertas": flags, "referencias_instrumentos": instrument,
        "cobertura": forceOCR ? "ocr-forcado-todas-paginas" : (useOCR ? "texto-nativo-e-tentativa-ocr" : "texto-nativo-sem-ocr"),
        "erros_ocr": ocrErrorCodes.sorted(),
        "posicoes_cpf": boxes,
        "posicoes_outros_dados_pessoais": privacy,
    ]
}

let arguments = CommandLine.arguments.dropFirst()
if ["--detect-barcodes", "--detect-private-regions"].contains(String(arguments.first ?? "")), arguments.count == 2 {
    guard let image = NSImage(contentsOfFile: String(arguments.last!)),
          let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { exit(2) }
    let result: Any = arguments.first == "--detect-private-regions"
        ? ["codigos":try barcodeRegions(cg),"assinaturas":try visualSignatureRegions(cg)]
        : try barcodeRegions(cg)
    let output = try JSONSerialization.data(withJSONObject: result, options: [.sortedKeys])
    print(String(data: output, encoding: .utf8)!)
    exit(0)
}
if arguments.contains("--self-test") {
    precondition(validCPF("12345678909"))
    precondition(!validCPF("11111111111"))
    precondition(countCPF("CNPJ 45.574.799/0001-68; CPF de teste 123.456.789-09") == 1)
    precondition(countCPF("Campo sintético quebrado: 12345678\n909") == 1)
    print("Diagnóstico: validação de CPF sintético passou; nenhum identificador é emitido.")
    exit(0)
}
guard let directory = arguments.first else {
    fputs("Uso: bash scripts/audit-documents.sh src/assets/documentos [--no-ocr]\n", stderr)
    exit(2)
}
let root = URL(fileURLWithPath: String(directory), isDirectory: true)
let files = try FileManager.default.contentsOfDirectory(at: root, includingPropertiesForKeys: [.isRegularFileKey, .isSymbolicLinkKey])
    .filter { $0.pathExtension.lowercased() == "pdf" }.sorted { $0.lastPathComponent < $1.lastPathComponent }
for file in files {
    let properties = try file.resourceValues(forKeys: [.isRegularFileKey, .isSymbolicLinkKey])
    guard properties.isRegularFile == true, properties.isSymbolicLink != true else { throw NSError(domain:"FluirAudit",code:2) }
    let record = try autoreleasepool { try audit(file, useOCR: !arguments.contains("--no-ocr"), forceOCR: arguments.contains("--force-ocr")) }
    let output = try JSONSerialization.data(withJSONObject: record, options: [.sortedKeys])
    print(String(data: output, encoding: .utf8)!)
    fflush(stdout)
}
