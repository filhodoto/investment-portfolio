import { Navigate, Route, Routes } from 'react-router-dom'

import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { isSupabaseConfigured } from '@/lib/env'
import { DashboardPage } from '@/pages/DashboardPage'
import { EstateAgentDetailPage } from '@/pages/EstateAgentDetailPage'
import { EstateAgentsPage } from '@/pages/EstateAgentsPage'
import { InvestmentDetailPage } from '@/pages/InvestmentDetailPage'
import { InvestmentsPage } from '@/pages/InvestmentsPage'
import { LawyerDetailPage } from '@/pages/LawyerDetailPage'
import { LawyersPage } from '@/pages/LawyersPage'
import { LoginPage } from '@/pages/LoginPage'
import { MortgageBrokersPage } from '@/pages/MortgageBrokersPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SetupNotice } from '@/pages/SetupNotice'

export function App() {
  if (!isSupabaseConfigured) {
    return <SetupNotice />
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="investments" element={<InvestmentsPage />} />
        <Route path="investments/:id" element={<InvestmentDetailPage />} />
        <Route path="lawyers" element={<LawyersPage />} />
        <Route path="lawyer/:id" element={<LawyerDetailPage />} />
        <Route path="mortgage-brokers" element={<MortgageBrokersPage />} />
        <Route path="estate-agents" element={<EstateAgentsPage />} />
        <Route path="estate-agent/:id" element={<EstateAgentDetailPage />} />
        <Route path="404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
  )
}
