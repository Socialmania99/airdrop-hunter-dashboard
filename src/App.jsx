import LoginGate from './LoginGate.jsx'
import Dashboard from './Dashboard.jsx'

export default function App() {
  return (
    <LoginGate>
      <Dashboard />
    </LoginGate>
  )
}
