import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { loginWithGoogle } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-10 rounded-xl shadow-2xl text-center">
        <h1 className="text-3xl font-bold mb-2 text-blue-600">AI Scheduler</h1>
        <p className="text-gray-600 mb-6">AIと計画を立ててみよう.</p>
        <button
          onClick={loginWithGoogle}
          className="bg-blue-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-600 transition duration-300">
          Googleアカウントで始める
        </button>
      </div>
    </div>
  );
}

