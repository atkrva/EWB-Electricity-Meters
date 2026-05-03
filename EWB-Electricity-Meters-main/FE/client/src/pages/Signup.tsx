/* This is the registration page. this page should allow users to create an account. 
Once they have created an account it should redirect to the pre-paid_plan_details page for them to fill out their 
plan details 

User Story Involved:
E004: As a user I would like to register an account so that I can login again later to check the app.
*/
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface FormData {
 fname: string;
 lname: string;
 password: string;
 ConfirmPassword: string;
}

export default function Signup() {
 const [errorMessage, setErrorMessage] = useState<string>('');
 const [validMessage, setValidMessage] = useState<string>('');
 const [showPassword, setShowPassword] = useState(false);
 const [formData, setFormData] = useState<FormData>({
   fname: '', 
   lname: '',
   password: '',
   ConfirmPassword: '',
 });

 const navigate = useNavigate()

 const handleChange = (e: any) => {
   setFormData(prevData => {
     const updatedData = { ...prevData, [e.target.id]: e.target.value };
 
     // Perform password validation if relevant
     if (e.target.id === 'password' || e.target.id === 'ConfirmPassword') {
       const { password, ConfirmPassword } = updatedData;
 
       if (!password || !ConfirmPassword) {
         setValidMessage('');
         setErrorMessage('Both password and ConfirmPassword are required');

       } else if (password !== ConfirmPassword) {
         setValidMessage('');
         setErrorMessage('Passwords do not match');
       } else {
         setErrorMessage('');
         setValidMessage('Passwords match');
       }
     }
 
     // Log the updated formData
     console.log(updatedData);
     return updatedData;
   });
 }

 const handleSubmit = async (e: any) => {
   e.preventDefault()

   // Create a new object excluding confirmPassword
   const { ConfirmPassword, ...dataToSubmit } = formData;
   
   try {
     const res = await fetch('/api/auth/sign-up', {
       method: "POST",
       headers: {
         'Content-Type': "application/json"
       },
       body: JSON.stringify(dataToSubmit)
     })
     const data = await res.json()
     console.log(data)
     if (data.success === false) {
       // todo: set loading and error
       return
     }
     navigate('/SignIn')
   } catch (error: any) {
     // todo: set loading and error
   }

   console.log(dataToSubmit);
 }

 const togglePasswordVisibility = () => {
   setShowPassword(!showPassword);
 };

 const isDisabled = errorMessage !== '';
 console.log(isDisabled)

   return (
     <div>

     <div className="absolute inset-x-0 justify-center z-10">
     <h1 className="text-3xl font-bold text-green-600 mb-4 p-2">EWB Electricity</h1>
     </div>

     <div className="min-h-screen flex items-center justify-center bg-gray-200">

     <div className="absolute inset-0 h-1/2 bg-gray-200 z-0"></div>
     <div className="absolute inset-x-0 bottom-0 h-1/2 bg-white z-0"></div>

       <div className="bg-white shadow-lg rounded-lg overflow-auto max-w-3xl w-full flex flex-col text-center p-8 z-10">

         <h2 className="text-2xl font-semibold text-gray-600 text-center">SignUp</h2>

       <form className="mt-6" onSubmit={handleSubmit}>
       <div className="mb-4">
             <label className="block text-gray-700 text-left">Username/Email</label>
             <input
               id='email'
               onChange={handleChange}
               type="text"
               placeholder="Enter your username"
               className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
             />
         </div>

         <div className="mb-4">
             <label className="block text-gray-700 text-left">First Name</label>
             <input
               id='fname'
               onChange={handleChange}
               type="text"
               placeholder="Enter your First Name"
               className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
             />
         </div>

         <div className="mb-4">
             <label className="block text-gray-700 text-left">Last Name</label>
             <input
               id='lname'
               onChange={handleChange}
               type="text"
               placeholder="Enter your Last Name"
               className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
             />
         </div>

       <div className="mb-4 relative">
     <label className="block text-gray-700 text-left">Password</label>
     <input
       id='password'
       onChange={handleChange}
       type={showPassword ? 'text' : 'password'}
       placeholder="Enter your password"
       className="w-full px-4 py-2 pr-16 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
     />
     <button
       type="button"
       onClick={togglePasswordVisibility}
       className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
       style={{ paddingTop: '2rem' }} 
     >
       {showPassword ? (
         <span className="text-sm">Hide</span>
       ) : (
         <span className="text-sm">Show</span>
       )}
     </button>

   </div>
         <div className="mb-4">
             <label className="block text-gray-700 text-left">Confirm Password </label>
             <input
             id='ConfirmPassword'
             onChange={handleChange}
             type={'password'}
             placeholder="Confirm your password"
             className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
             />
         </div>
         {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
         {validMessage && <p style={{ color: 'green' }}>{validMessage}</p>}
         <button
           type="submit"
           className={`w-full font-bold py-2 px-4 rounded-lg transition duration-300 ${
             isDisabled
               ? 'bg-gray-400 text-gray-200 cursor-not-allowed' // Styles when disabled
               : 'bg-green-600 text-white hover:bg-green-500' // Styles when enabled
           }`}
           disabled={isDisabled}
         >
           SIGN UP
       </button>
       </form>

         </div>
           </div>
           </div>
   )
 }
