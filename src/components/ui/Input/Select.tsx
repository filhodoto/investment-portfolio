import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'

import { FieldShell } from '@/components/ui/Input/FieldShell'
import { controlClasses } from '@/components/ui/control-classes'
import { cn } from '@/lib/utils'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps {
  label: string
  hint?: string
  error?: string
  hideLabel?: boolean
  containerClassName?: string
  className?: string
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  name?: string
  required?: boolean
  disabled?: boolean
}

interface ListPosition {
  left: number
  width: number
  top?: number
  bottom?: number
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Custom listbox that matches the rest of the form controls. Native `<select>`
 * menus cannot be styled consistently across browsers, so this recreates the
 * behaviour with keyboard support and the same visual language as the filters.
 * The menu is rendered in a portal so scrollable containers (e.g. modals) never
 * clip it.
 */
export function Select({
  label,
  hint,
  error,
  hideLabel,
  containerClassName,
  className,
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  name,
  required,
  disabled,
}: SelectProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [position, setPosition] = useState<ListPosition | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined

  useEffect(() => {
    if (!open) return

    const updatePosition = () => {
      const rect = buttonRef.current?.getBoundingClientRect()
      if (!rect) return
      const spaceBelow = window.innerHeight - rect.bottom
      const openUp = spaceBelow < 280 && rect.top > spaceBelow
      setPosition({
        left: rect.left,
        width: Math.max(rect.width, 160),
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + 6 }),
      })
    }

    updatePosition()
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        !containerRef.current?.contains(target) &&
        !listRef.current?.contains(target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open])

  useEffect(() => {
    if (!open || activeIndex < 0) return
    const option = listRef.current?.children[activeIndex] as HTMLElement | undefined
    option?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  const openList = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
    setOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (!option) return
    onChange(option.value)
    setActiveIndex(index)
    setOpen(false)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return

    if (!open) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault()
        openList()
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((previous) => (previous + 1) % Math.max(options.length, 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex(
          (previous) => (previous - 1 + Math.max(options.length, 1)) % Math.max(options.length, 1),
        )
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(0)
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(Math.max(options.length - 1, 0))
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        setOpen(false)
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        break
    }
  }

  return (
    <FieldShell
      label={label}
      htmlFor={id}
      hint={hint}
      error={error}
      required={required}
      hideLabel={hideLabel}
      className={containerClassName}
    >
      <div ref={containerRef} className="relative">
        <button
          ref={buttonRef}
          type="button"
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={`${id}-listbox`}
          aria-activedescendant={
            open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined
          }
          aria-invalid={Boolean(error)}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          className={controlClasses({
            invalid: Boolean(error),
            className: cn(
              'flex items-center justify-between gap-2 pr-9 pl-3 text-left',
              className,
            ),
          })}
        >
          <span className={cn('truncate', !selectedOption && 'text-slate-400 dark:text-slate-500')}>
            {selectedOption?.label ?? placeholder}
          </span>
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className={cn(
              'pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400 transition-transform dark:text-slate-500',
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

        {open &&
          position &&
          createPortal(
            <ul
              ref={listRef}
              id={`${id}-listbox`}
              role="listbox"
              aria-label={label}
              tabIndex={-1}
              style={{
                position: 'fixed',
                left: position.left,
                width: position.width,
                top: position.top,
                bottom: position.bottom,
              }}
              className="z-[60] max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 dark:border-slate-700 dark:bg-slate-900 dark:ring-black/40"
            >
              {options.length === 0 ? (
                <li className="px-2.5 py-2 text-sm text-slate-500 dark:text-slate-400">
                  No options
                </li>
              ) : (
                options.map((option, index) => {
                  const selected = option.value === value
                  return (
                    <li
                      key={option.value}
                      id={`${id}-option-${index}`}
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(index)}
                      className={cn(
                        'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors',
                        index === activeIndex
                          ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-300',
                        selected && 'font-medium text-indigo-700 dark:text-indigo-300',
                        selected && index === activeIndex && 'bg-indigo-50 dark:bg-indigo-950/50',
                      )}
                    >
                      <span className="truncate">{option.label}</span>
                      {selected && <CheckIcon className="size-4 shrink-0" />}
                    </li>
                  )
                })
              )}
            </ul>,
            document.body,
          )}

        {name && <input type="hidden" name={name} value={value} />}
      </div>
    </FieldShell>
  )
}
