import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { CardBody } from '@/components/ui/Card'
import { markdownToPlainText } from '@/components/ui/Markdown'
import { getContactHref } from '@/features/estateAgents/contact'
import type { EstateAgent, Investment } from '@/types/models'

export interface EstateAgentTableProps {
  agents: EstateAgent[]
  totalCount: number
  investmentsByAgent: Map<string, Investment[]>
  onEdit: (agent: EstateAgent) => void
  onDelete: (agent: EstateAgent) => void
}

const DELETE_CLASSES =
  'text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-300'

export function EstateAgentTable({
  agents,
  totalCount,
  investmentsByAgent,
  onEdit,
  onDelete,
}: EstateAgentTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[62rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
            <th scope="col" className="px-5 py-3">
              Name
            </th>
            <th scope="col" className="px-4 py-3">
              Contact
            </th>
            <th scope="col" className="px-4 py-3">
              Country
            </th>
            <th scope="col" className="px-4 py-3">
              Office
            </th>
            <th scope="col" className="px-4 py-3">
              Website
            </th>
            <th scope="col" className="px-4 py-3">
              Investments
            </th>
            <th scope="col" className="px-5 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {agents.map((agent) => {
            const contactHref = getContactHref(agent.contact)
            const linkedInvestments = investmentsByAgent.get(agent.id) ?? []

            return (
              <tr
                key={agent.id}
                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="px-5 py-3">
                  <Link
                    to={`/estate-agent/${agent.id}`}
                    className="font-medium text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                  >
                    {agent.name}
                  </Link>
                  {agent.notes && (
                    <p className="mt-0.5 line-clamp-1 max-w-72 text-xs text-slate-500 dark:text-slate-400">
                      {markdownToPlainText(agent.notes)}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  {agent.contact ? (
                    contactHref ? (
                      <a
                        href={contactHref}
                        className="text-slate-700 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                      >
                        {agent.contact}
                      </a>
                    ) : (
                      <span className="text-slate-700 dark:text-slate-300">{agent.contact}</span>
                    )
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">—</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                  {agent.country ?? <span className="text-slate-400 dark:text-slate-500">—</span>}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                  {agent.office ?? <span className="text-slate-400 dark:text-slate-500">—</span>}
                </td>
                <td className="px-4 py-3">
                  {agent.website ? (
                    <a
                      href={agent.website}
                      target="_blank"
                      rel="noreferrer"
                      title={agent.website}
                      className="block max-w-48 truncate text-slate-700 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                    >
                      {agent.website}
                    </a>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {linkedInvestments.length > 0 ? (
                    <ul className="flex max-w-64 flex-col gap-1">
                      {linkedInvestments.map((investment) => (
                        <li key={investment.id}>
                          <Link
                            to={`/investments/${investment.id}`}
                            className="block truncate text-slate-700 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                            title={investment.title}
                          >
                            {investment.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">—</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(agent)}>
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={DELETE_CLASSES}
                      onClick={() => onDelete(agent)}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <CardBody className="border-t border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Showing {agents.length} of {totalCount} estate agents. Deleting an estate agent keeps their
        investments — the link is simply cleared.
      </CardBody>
    </div>
  )
}
