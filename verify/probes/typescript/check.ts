import { API } from 'typescript/sync'
import { createFileSystemWithLib } from 'typescript/fs'

export const api = new API()

// Type-checks in-memory files with the pinned compiler and returns the diagnostic codes in order.
export function check(source: string | Record<string, string>, compilerOptions: Record<string, unknown> = {}): number[] {
  const files = Object.entries(typeof source === 'string' ? { 'a.ts': source } : source).map(([name, text]): [string, string] => [`/p/${name}`, text])
  using snapshot = api.createSnapshot({
    fileSystem: createFileSystemWithLib(files),
    createPrograms: [{ rootFiles: files.map(([name]) => name), compilerOptions: { noEmit: true, strict: true, ...compilerOptions } }],
  })
  using program = snapshot.operation.createdPrograms[0]!
  return [...program.getProgramDiagnostics(), ...program.getSyntacticDiagnostics(), ...program.getSemanticDiagnostics(), ...(compilerOptions.declaration ? program.getDeclarationDiagnostics() : [])].map(({ code }) => code)
}
