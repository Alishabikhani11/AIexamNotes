import React ,{useEffect} from 'react'
import{Route,Routes} from 'react-router-dom'
import Home from './pages/Home'
import Auth from './pages/Auth'
import History from './pages/History'
import ExamNotes from './pages/ExamNotes.jsx'
import Pricing from './pages/Pricing'
import PaymentSuccess from './pages/PaymentSuccess.jsx'
import PaymentFailed from './pages/PaymentFailed.jsx'
import { getCurrentUser } from './services/api.js'
export const serverUrl=import.meta.env.VITE_SERVER_URL || "http://localhost:8000"
import { useDispatch, useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
const App = () => {
  const dispatch=useDispatch()

  useEffect(()=>{
    getCurrentUser(dispatch)
  },[dispatch])
  
 const user = useSelector((state) => state.user)

const userData = user?.userData
  console.log(userData)
  

  return (
  <>
  <Routes>
    <Route path='/' element={userData? <Home/> : <Navigate to="/auth" replace/>}/>
    <Route path='/auth' element={userData ? <Navigate to="/" replace/> : <Auth/>}/>
    <Route path='/history' element={userData ? <History/>:<Navigate to="/auth" replace/>}/>
    <Route path='/notes' element={userData ? <ExamNotes/> :<Navigate to="/auth" replace/>}/>
    <Route path='/pricing' element={userData ? <Pricing/>: <Navigate to="/auth" replace/>}/>
    <Route path='payment-success' element={<PaymentSuccess/>}/>
    <Route path='payment-failed' element={<PaymentFailed/>}/>


  </Routes>
  </>
  )
}

export default App
