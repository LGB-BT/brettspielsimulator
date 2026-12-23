// Erzeugt aus den JSON-Schemas die TypeScript-Typen und die Prüffunktionen.
// Die Prüffunktionen entstehen vorab, weil Ajv sonst im Browser eval bräuchte (siehe SECURITY.md).
// Mit --check wird nur geprüft, ob die Dateien aktuell sind (für CI).
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Ajv2020 } from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import standaloneCode from 'ajv/dist/standalone/index.js'
import { compile } from 'json-schema-to-typescript'
import { build } from 'vite'

const engineDir = fileURLToPath(new URL('../src/engine/', import.meta.url))
const documents = {
  manifest: 'game.manifest',
  tableState: 'table-state',
  privateState: 'private-state',
  command: 'command',
}
const banner = 'Automatisch erzeugt aus src/engine/schemas. Nicht von Hand ändern: npm run types:generate'

async function generateTypes() {
  // Ein gemeinsamer Einstieg, damit geteilte Definitionen nur einmal erzeugt werden.
  const root = {
    title: 'SchemaDocuments',
    type: 'object',
    additionalProperties: false,
    required: Object.keys(documents),
    properties: Object.fromEntries(
      Object.entries(documents).map(([key, name]) => [key, { $ref: `${name}.schema.json` }]),
    ),
  }
  return compile(root, 'SchemaDocuments', {
    cwd: `${engineDir}schemas/`,
    bannerComment: `/* ${banner} */`,
    ignoreMinAndMaxItems: true,
    style: { semi: false, singleQuote: true },
  })
}

async function generateValidators() {
  const ajv = new Ajv2020({
    strict: true,
    strictRequired: false,
    allErrors: true,
    discriminator: true,
    inlineRefs: false,
    messages: false,
    code: { source: true, esm: true },
  })
  addFormats.default(ajv)
  const exports = {}
  for (const name of ['common', ...Object.values(documents)]) {
    const schema = JSON.parse(await readFile(`${engineDir}schemas/${name}.schema.json`, 'utf8'))
    ajv.addSchema(schema)
    exports[name] = schema.$id
  }
  const code = standaloneCode.default(
    ajv,
    Object.fromEntries(Object.entries(documents).map(([key, name]) => [key, exports[name]])),
  )
  // Bündeln, damit die Datei ohne Ajv auskommt.
  const cacheDir = fileURLToPath(new URL('../node_modules/.cache/', import.meta.url))
  const entry = `${cacheDir}validators.js`
  await mkdir(cacheDir, { recursive: true })
  await writeFile(entry, code)
  const result = await build({
    configFile: false,
    logLevel: 'error',
    build: {
      write: false,
      minify: true,
      target: 'es2023',
      lib: { entry, formats: ['es'], fileName: 'validators' },
    },
  })
  const { output } = Array.isArray(result) ? result[0] : result
  return `/* ${banner} */\n${output[0].code}`
}

const files = {
  'types/generated.ts': await generateTypes(),
  'validation/validators.generated.js': await generateValidators(),
}

let outdated = false
for (const [name, content] of Object.entries(files)) {
  if (!process.argv.includes('--check')) {
    await writeFile(engineDir + name, content)
    console.log(`${name} geschrieben.`)
    continue
  }
  const current = (await readFile(engineDir + name, 'utf8').catch(() => '')).replaceAll('\r\n', '\n')
  if (current !== content) {
    console.error(`${name} passt nicht zu den Schemas. Bitte "npm run types:generate" ausführen.`)
    outdated = true
  }
}
if (outdated) process.exit(1)
