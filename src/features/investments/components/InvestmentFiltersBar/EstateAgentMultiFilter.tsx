import { useEffect, useMemo, useRef, useState } from 'react'

import { controlClasses } from '@/components/ui/control-classes'
import { cn } from '@/lib/utils'
import type { EstateAgent } from '@/types/models'

export interface EstateAgentMultiFilterProps {
  agents: EstateAgent[]
  /** Selected estate agent ids, plus the `'none'` sentinel for unassigned. */
  selected: string[]
  onChange: (values: string[]) => void
}

/**
 * Checkbox dropdown used by the investment filter bar. It stays open while
 * options are toggled, so several estate agents can be picked in one go.
 */
export function EstateAgentMultiFilter({
  agents,
  selected,
  onChange,
}: EstateAgentMultiFilterProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const label = useMemo(() => {
    if (selected.length === 0) return 'All estate agents'
    if (selected.length === 1) {
      if (selected[0] === 'none') return 'No estate agent'
      return agents.find((agent) => agent.id === selected[0])?.name ?? '1 estate agent'
    }
    return `${selected.length} selected`
  }, [agents, selected])

  const toggle = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-haspopup="true"
        className={controlClasses({
          className: 'flex items-center justify-between gap-2 px-3 text-left',
        })}
      >
        <span className="truncate">{label}</span>
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className={cn(
            'size-4 shrink-0 text-slate-400 transition-transform dark:text-slate-500',
            open && 'rotate-180',
          )}
          aria-hidden
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          role="group"
          aria-label="Filter by estate agent"
          className="absolute z-20 mt-1 max-h-72 w-full min-w-56 overflow-y-auto rounded-lg bg-white p-1 shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
        >
          <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800">
            <input
              type="checkbox"
              checked={selected.includes('none')}
              onChange={() => toggle('none')}
              className="size-4 accent-indigo-600"
            />
            No estate agent assigned
          </label>

          {agents.length > 0 && (
            <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
          )}

          {agents.map((agent) => (
            <label
              key={agent.id}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <input
                type="checkbox"
                checked={selected.includes(agent.id)}
                onChange={() => toggle(agent.id)}
                className="size-4 accent-indigo-600"
              />
              <span className="truncate">{agent.name}</span>
            </label>
          ))}

          {selected.length > 0 && (
            <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onChange([])}
                className="w-full rounded-md px-2 py-1.5 text-left text-xs font-medium text-indigo-600 hover:bg-slate-50 dark:text-indigo-400 dark:hover:bg-slate-800"
              >
                Clear selection
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
