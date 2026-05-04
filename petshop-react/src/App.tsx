import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div>宠物服务平台</div>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
