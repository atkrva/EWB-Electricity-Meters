import { Link } from 'react-router-dom';


export default function Greeting() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gray-100">
      <h1 className="text-4xl font-bold text-green-600 mb-6">Welcome to EWB Electricity</h1>
      <p className="text-xl text-gray-700 mb-6">Powering your future with sustainable energy solutions.</p>

      <div className="space-y-4">
        <Link to="/Signin">
          <button className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-500 transition duration-300">
            Login
          </button>
        </Link>
        <Link to="/Signup">
          <button className="bg-gray-200 text-green-600 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition duration-300">
            Sign Up
          </button>
        </Link>
      </div>
    </div>
  )
}
