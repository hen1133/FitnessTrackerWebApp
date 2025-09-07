import React from 'react'

export default function ForgotPassword(){
  return (
    <div className="max-w-md mx-auto card">
      <h2 className="text-xl font-semibold mb-4">Reset Password</h2>
      <form className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" placeholder="you@example.com" />
        </div>
        <button className="btn w-full">Send Reset Link</button>
      </form>
    </div>
  )
}