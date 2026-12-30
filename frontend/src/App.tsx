// Sementara: tampilan default = prototype (public/prototype.html).
// Nanti halaman diganti satu per satu dengan komponen React yang tersambung ke API.
function App() {
  return (
    <iframe
      src="/prototype.html"
      title="HR prototype"
      style={{ border: 0, width: '100vw', height: '100vh', display: 'block' }}
    />
  )
}

export default App
