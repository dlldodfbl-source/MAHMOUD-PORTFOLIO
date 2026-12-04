import { useState } from 'react'
import { Routes,Route } from 'react-router-dom'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import Navbar from './components/Navbar'
import Home from './Pages/Home'
import Contact from './Pages/Contact'

function App() {
  const [count, setCount] = useState(0)
  return (
    <>
    
       <Navbar />
       <div className="portfolio-content">
       <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<Contact />} />
    </Routes>
    </div>
          </>
  )
}

export default App
