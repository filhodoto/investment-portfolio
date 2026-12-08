import { useEffect, useMemo, useRef, useState } from 'react'

import { controlClasses } from '@/components/ui/control-classes'
import { cn } from '@/lib/utils'

export interface MultiSelectOption {
  value: string
  label: string
}

export interface MultiSelectFilterProps {
  /** Text shown on the trigger when nothing is selected, e.g. "All statuses". */
  allLabel: string
  options: MultiSelectOption[]
  selected: string[]
  onChange: (values: string[]) => void
  /** Optional option pinned above the list, e.g. "No lawyer assigned". */
  noneOption?: MultiSelectOption
  className?: string
}

/**
 * Checkbox dropdown shared by every filter bar. It stays open while options are
 * toggled, so several values can be picked in one go.
 */
export function MultiSelectFilter({
  allLabel,
  options,
  selected,
  onChange,
  noneOption,
  className,
}: MultiSelectFilterProps) {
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
    if (selected.length === 0) return allLabel
    if (selected.length === 1) {
      const value = selected[0]
      if (noneOption?.value === value) return noneOption.label
      return options.find((option) => option.value === value)?.label ?? '1 selected'
    }
    return `${selected.length} selected`
  }, [allLabel, noneOption, options, selected])

  const toggle = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    )
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={allLabel}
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
          aria-label={allLabel}
          className="absolute z-20 mt-1 max-h-72 w-full min-w-56 overflow-y-auto rounded-lg bg-white p-1 shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
        >
          {noneOption && (
            <>
              <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800">
                <input
                  type="checkbox"
                  checked={selected.includes(noneOption.value)}
                  onChange={() => toggle(noneOption.value)}
                  className="size-4 accent-indigo-600"
                />
                {noneOption.label}
              </label>

              {options.length > 0 && (
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              )}
            </>
          )}

          {options.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <input
                type="checkbox"
                checked={selected.includes(option.value)}
                onChange={() => toggle(option.value)}
                className="size-4 accent-indigo-600"
              />
              <span className="truncate">{option.label}</span>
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
