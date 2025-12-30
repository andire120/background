import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Lobby from './features/Lobby'
import RequestTracer from './features/RequestTracer'
import AsyncLab from './features/AsyncLab'
import TransactionWar from './features/TransactionWar'

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/request-tracer" element={<RequestTracer />} />
          <Route path="/async-lab" element={<AsyncLab />} />
          <Route path="/transaction-war" element={<TransactionWar />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default App