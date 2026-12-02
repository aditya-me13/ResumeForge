import { APP_NAME, APP_VERSION, formatVersion } from '../shared/config'

export function App() {
  return (
    <div className="app">
      <header className="app__header">
        <h1>{APP_NAME}</h1>
        <p className="app__tagline">
          One master resume. Many tailored versions. Drag, tweak, download.
        </p>
      </header>
      <main className="app__main">
        <p>The editor is under construction.</p>
      </main>
      <footer className="app__footer">
        <span>{formatVersion(APP_VERSION)}</span>
        <span>Your data stays in this browser.</span>
      </footer>
    </div>
  )
}
