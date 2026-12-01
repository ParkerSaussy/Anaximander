import MapView from './components/MapView'
import './App.css'

// Computed once at module load (not during render) so oxlint's react
// purity rule doesn't flag calling `Date` as an impure render-time call.
const currentYear = new Date().getFullYear()

function App() {
  return (
    <div className="app">
      <MapView>
        <div className="info-panel">
          <h1>Anaximander</h1>
          <p>MapLibre GL JS base map, ready for overlays.</p>
        </div>
        <footer className="site-footer">
          <small>&copy; Parker Saussy {currentYear}. Built with React, Vite &amp; MapLibre GL JS.</small>
        </footer>
      </MapView>
    </div>
  )
}

export default App
