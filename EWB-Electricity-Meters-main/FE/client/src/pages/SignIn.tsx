import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import { signInStart, signInSuccess, signInFailure } from "../redux/user/userSlice.ts"

export default function Login() {
  const [formData, setFormData] = useState({})
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    })
  }
  
  const handleSubmit = async (e: any) => {
    e.preventDefault()
    try {
      dispatch(signInStart())
      const res = await fetch('/api/auth/sign-in', {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      console.log(data)
      if (data.success === false) {
        dispatch(signInFailure(data.message))
        return
      }
      dispatch(signInSuccess(data))

      if (data.isAdmin) {
        navigate('/Admin');
        } else {
        navigate('/Homepage');
      }
    } catch (error: any) {
      dispatch(signInFailure(error.message))
    }
  }
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-200">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full max-w-md p-8">
        <h1 className="text-3xl font-bold text-green-600 mb-4">EWB Electricity</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-6">Login</h2>
        <p className="text-sm text-gray-600">
            Don’t have an account? <Link to="/signup" className="text-blue-500 hover:underline">Sign up here</Link>
        </p>

        <form className="mt-6" onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700">Username</label>
            <input
              id='email'
              type="text"
              placeholder="Enter your username"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
              onChange={handleChange}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Password</label>
            <input
              id='password'
              type="password"
              placeholder="Enter your password"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
              onChange={handleChange}
            />
            <div className="text-right mt-2">
              <a href="#" className="text-sm text-blue-500 hover:underline">Forgot Password?</a>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-500 transition duration-300"
          >
            LOG IN
          </button>
        </form>
      </div>
    </div>
  )
}
