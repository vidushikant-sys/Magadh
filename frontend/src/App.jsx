import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout.jsx'
import { Loading } from './components/StateViews.jsx'

// Each page is loaded only when opened: a smaller first download for basic phones and slow networks.
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const SatelliteMap = lazy(() => import('./pages/SatelliteMap.jsx'))
const CropHealth = lazy(() => import('./pages/CropHealth.jsx'))
const CropDoctor = lazy(() => import('./pages/CropDoctor.jsx'))
const FloodIntelligence = lazy(() => import('./pages/FloodIntelligence.jsx'))
const RainfallAnalytics = lazy(() => import('./pages/RainfallAnalytics.jsx'))
const TemperatureMonitoring = lazy(() => import('./pages/TemperatureMonitoring.jsx'))
const CropAdvisory = lazy(() => import('./pages/CropAdvisory.jsx'))
const KisanAssistant = lazy(() => import('./pages/KisanAssistant.jsx'))
const Reports = lazy(() => import('./pages/Reports.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))

export default function App() {
  return (
    <Suspense fallback={<Loading label="Loading…" className="min-h-[50vh]" />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="map" element={<SatelliteMap />} />
          <Route path="crop-health" element={<CropHealth />} />
          <Route path="doctor" element={<CropDoctor />} />
          <Route path="flood" element={<FloodIntelligence />} />
          <Route path="rainfall" element={<RainfallAnalytics />} />
          <Route path="temperature" element={<TemperatureMonitoring />} />
          <Route path="advisory" element={<CropAdvisory />} />
          <Route path="assistant" element={<KisanAssistant />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
