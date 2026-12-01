import MapView from './components/MapView'
import './App.css'

function App() {
  return (
    <div className="app">
      <MapView>
        <div className="info-panel">
          <h1>Anaximander</h1>
          <p>MapLibre GL JS base map, ready for overlays.</p>
        </div>
      </MapView>
    </div>
  )
}

export default App
