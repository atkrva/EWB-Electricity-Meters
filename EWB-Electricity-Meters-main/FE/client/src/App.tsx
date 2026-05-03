import {BrowserRouter, Routes, Route} from 'react-router-dom'
import SignIn from './pages/SignIn'
import Signup from './pages/Signup'
import Homepage from './pages/Homepage'
import Prepaid_Plan_Details from './pages/Prepaid_Plan_Details'
import View_Plan from './pages/View_Plan'
import Greeting from './pages/Greeting'
import Profile from './pages/Profile'
import UpdatePassword from './pages/UpdatePassword'
import Forgot_Password from './pages/Forgot_Password'
import Appliance from './pages/Appliance'
import Admin from './pages/Admin'

export default function App(){
  return (
    <BrowserRouter>
    <Routes>
    <Route path='/SignIn' element = {<SignIn/>}></Route>
    <Route path='/Signup' element = {<Signup/>}></Route>
    <Route path='/Homepage' element = {<Homepage/>}></Route>
    <Route path='/View_Plan' element = {<View_Plan/>}></Route>
    <Route path='/' element = {<Greeting/>}></Route>
    <Route path='/Profile' element={<Profile />} />
    <Route path='/UpdatePassword' element={<UpdatePassword/>}/>
    <Route path='/Forgot_Password' element = {<Forgot_Password/>}></Route>
    <Route path='/Appliance' element = {<Appliance/>}></Route>
    <Route path='/Admin' element = {<Admin/>}></Route>
    </Routes>
    </BrowserRouter>
    
  )
}