import type { Issue } from '../engine/index.ts'

/** Was nicht geklappt hat, mit Fundstellen. */
export function Issues({ issues }: { issues: readonly Issue[] }) {
  return (
    <div role="alert" className="rounded-md border border-brick/50 bg-brick-light p-3">
      <p className="font-medium">Das hat nicht geklappt:</p>
      <ul className="list-disc pl-5">
        {issues.map(({ path, message }, i) => (
          <li key={i} className="break-words">
            {path && <code className="text-sm">{path}: </code>}
            {message}
          </li>
        ))}
      </ul>
    </div>
  )
}
