import { lazy, Suspense } from 'react'
import { Routes,Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './Pages/Home'
import ViewportActivity from './components/ViewportActivity'
import Projects from './Pages/Projects'
import AIAssistant from './Pages/AIAssistant'

const Contact = lazy(() => import('./Pages/Contact'))

function App() {
  return (
    <>
    
       <Navbar />
       <div className="portfolio-content">
       <Suspense fallback={null}><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<ViewportActivity><Contact /></ViewportActivity>} />
   <Route path="/projects" element={<Projects/>} />
   <Route path="/ai-assistant" element={<AIAssistant/>} />
    </Routes></Suspense>
    </div>
          </>
  )
}

export default App
