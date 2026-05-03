/* This is the registration page. this page should allow users to create an account. 
Once they have created an account it should redirect to the pre-paid_plan_details page for them to fill out their 
plan details 

User Story Involved:
E004: As a user I would like to register an account so that I can login again later to check the app.
*/
import { useState } from "react";

export default function Forgot_Password() {
  const [formData, setFormData] = useState({});
  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/forgot-pwd", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log(data);
      if (data.success === false) {
        // todo: set loading and error + success message
        return;
      }
    } catch (error: any) {
      //set error for when you can't find an email, or don't.
      console.log(error)
    }
  };

  return (
    <div>
      <div className="absolute inset-x-0 justify-center z-10">
        <h1 className="text-3xl font-bold text-green-600 mb-4 p-2">
          EWB Electricity
        </h1>
      </div>

      <div className="min-h-screen flex items-center justify-center bg-gray-200">
        <div className="absolute inset-0 h-1/2 bg-gray-200 z-0"></div>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-white z-0"></div>

        <div className="bg-white shadow-lg rounded-lg overflow-auto max-w-3xl w-full flex flex-col text-center p-8 z-10">
          <h2 className="text-2xl font-semibold text-gray-600 text-center">
            Forgot Password?
          </h2>

          <form className="mt-6" onSubmit={handleSubmit}>
            <label className="block text-gray-700 text-center">
              Enter your email and we'll send you a new password
            </label>

            <div className="mb-4">
              <label className="block text-gray-700 text-left">Email</label>
              <input
                id="email"
                type="text"
                placeholder="Enter your Email"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                onChange={handleChange}
              />
            </div>

            <div className="mb-4 relative"></div>
          <button
          type="submit"
          className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-500 transition duration-300"
          >
            Send Password Reset Link
          </button>
          </form>
        </div>
      </div>
    </div>
  );
}
