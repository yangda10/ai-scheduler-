import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import TodoList from './components/TodoList';
import ChatWindow from './components/ChatWindow';

function AppContent() {
  const { currentUser, logout } = useAuth();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 flex flex-col">
      <header className="bg-white shadow-md p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">AI Scheduler</h1>
        <div className="flex items-center">
          <span className="mr-4">こんにちは, {currentUser.displayName} さま</span>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            ログアウト
          </button>
        </div>
      </header>
      <main className="flex-grow container mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">タスクリスト</h2>
          <TodoList />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col">
           <h2 className="text-xl font-semibold mb-4 border-b pb-2">AIプランナー</h2>
          <ChatWindow />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

