import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { InvestmentStatusBadge } from '@/features/investments/components/InvestmentStatusBadge'
import { SortableHeader } from '@/features/investments/components/InvestmentTable/SortableHeader'
import { cn, formatArea, formatCurrency, formatDate } from '@/lib/utils'
import type { Investment, InvestmentSortField, SortDirection } from '@/types/models'

/**
 * Keeps the actions column visible when the table scrolls horizontally on
 * desktop. The solid background stops the scrolled cells showing through.
 */
const STICKY_ACTIONS_HEADER =
  'md:sticky md:right-0 md:z-10 md:border-l md:border-slate-200 md:bg-white dark:md:border-slate-800 dark:md:bg-slate-900'
const STICKY_ACTIONS_CELL = `${STICKY_ACTIONS_HEADER} md:group-hover:bg-slate-50 dark:md:group-hover:bg-slate-800`

export interface InvestmentTableProps {
  investments: Investment[]
  sort: InvestmentSortField
  direction: SortDirection
  onSort: (field: InvestmentSortField) => void
  onEdit: (investment: Investment) => void
  onDelete: (investment: Investment) => void
}

export function InvestmentTable({
  investments,
  sort,
  direction,
  onSort,
  onEdit,
  onDelete,
}: InvestmentTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[68rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
            <th scope="col" className="px-5 py-3 text-left">
              Property
            </th>
            <th scope="col" className="px-4 py-3 text-left">
              Type
            </th>
            <th scope="col" className="px-4 py-3 text-left">
              Status
            </th>
            <th scope="col" className="px-4 py-3 text-left">
              Country
            </th>
            <SortableHeader
              field="asking_price"
              label="Asking"
              align="right"
              sort={sort}
              direction={direction}
              onSort={onSort}
            />
            <th scope="col" className="px-4 py-3 text-left">
              Estate agent
            </th>
            <SortableHeader
              field="expected_earnings"
              label="Expected"
              align="right"
              sort={sort}
              direction={direction}
              onSort={onSort}
            />
            <th scope="col" className="px-4 py-3 text-left">
              Lawyer
            </th>
            <SortableHeader
              field="created_at"
              label="Added"
              sort={sort}
              direction={direction}
              onSort={onSort}
            />
            <th scope="col" className={cn('px-5 py-3 text-right', STICKY_ACTIONS_HEADER)}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {investments.map((investment) => (
            <tr
              key={investment.id}
              className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
            >
              <td className="max-w-72 px-5 py-3">
                <Link
                  to={`/investments/${investment.id}`}
                  className="font-medium text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                >
                  {investment.title}
                </Link>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {[investment.address, investment.city].filter(Boolean).join(', ') || 'No location'}
                  {investment.area_sqm ? ` · ${formatArea(investment.area_sqm)}` : ''}
                </p>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                {investment.typology}
              </td>
              <td className="px-4 py-3">
                <InvestmentStatusBadge status={investment.status} />
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                {investment.country || <span className="text-slate-400 dark:text-slate-500">—</span>}
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-300">
                {formatCurrency(investment.asking_price)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                {investment.estate_agent ? (
                  <Link
                    to={`/estate-agent/${investment.estate_agent.id}`}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    {investment.estate_agent.name}
                  </Link>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-right font-medium whitespace-nowrap tabular-nums text-emerald-700 dark:text-emerald-400">
                {formatCurrency(investment.expected_earnings)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                {investment.lawyer?.name ?? (
                  <span className="text-slate-400 dark:text-slate-500">—</span>
                )}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                {formatDate(investment.created_at)}
              </td>
              <td className={cn('px-5 py-3', STICKY_ACTIONS_CELL)}>
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(investment)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                    onClick={() => onDelete(investment)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
