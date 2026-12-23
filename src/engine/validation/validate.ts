import type { SchemaDocuments } from '../types/index.ts'
import * as validators from './validators.generated.js'

export interface Issue {
  /** JSON Pointer oder Dateipfad; leer für das ganze Dokument. */
  path: string
  message: string
}

const maxIssues = 50

/** Prüft ein Dokument gegen sein JSON-Schema. Eine leere Liste heißt gültig. */
export function validateDocument(kind: keyof SchemaDocuments, data: unknown): Issue[] {
  const validate = validators[kind]
  if (validate(data)) return []
  const issues = new Map<string, Issue>()
  for (const error of validate.errors ?? []) {
    const issue = { path: error.instancePath, message: describe(error) }
    issues.set(`${issue.path} ${issue.message}`, issue)
    if (issues.size >= maxIssues) break
  }
  return [...issues.values()]
}

function describe({ keyword, params }: validators.SchemaError): string {
  switch (keyword) {
    case 'required':
      return `Pflichtfeld "${params.missingProperty}" fehlt.`
    case 'additionalProperties':
      return `Unbekanntes Feld "${params.additionalProperty}".`
    case 'type':
      return `Falscher Datentyp, erwartet: ${params.type}.`
    case 'const':
      return `Erlaubt ist nur ${JSON.stringify(params.allowedValue)}.`
    case 'enum':
      return `Erlaubt sind nur: ${(params.allowedValues as unknown[]).join(', ')}.`
    case 'minLength':
    case 'minItems':
    case 'minProperties':
      return `Zu kurz, mindestens ${params.limit}.`
    case 'maxLength':
    case 'maxItems':
      return `Zu lang, höchstens ${params.limit}.`
    case 'minimum':
    case 'maximum':
    case 'exclusiveMinimum':
      return `Wert außerhalb des Bereichs (${params.comparison} ${params.limit}).`
    case 'pattern':
    case 'format':
      return 'Unzulässiges Format.'
    case 'discriminator':
      return `Unbekannte Art in Feld "${params.tag}".`
    case 'propertyNames':
      return `Unzulässiger Schlüssel "${params.propertyName}".`
    default:
      return `Ungültig (${keyword}).`
  }
}
