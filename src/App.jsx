import { lazy, Suspense } from 'react'
import { Routes,Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import LanguageDocument from './components/LanguageDocument'
import Home from './Pages/Home'
import ViewportActivity from './components/ViewportActivity'
import Projects from './Pages/Projects'
import AIAssistant from './Pages/AIAssistant'
import AdminDashboard from './Pages/AdminDashboard'

const Contact = lazy(() => import('./Pages/Contact'))

function App() {
  return (
    <>
    
       <LanguageDocument />
       <Navbar />
       <div className="portfolio-content">
       <div className="portfolio-flip-viewport"><div className="portfolio-flip-page"><div className="portfolio-flip-document">
       <Suspense fallback={null}><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<ViewportActivity><Contact /></ViewportActivity>} />
   <Route path="/projects" element={<Projects/>} />
   <Route path="/ai-assistant" element={<AIAssistant/>} />
   <Route path="/admin-dashboard" element={<AdminDashboard/>}/>
    </Routes></Suspense>
    </div></div></div>
    </div>
          </>
  )
}

export default App
