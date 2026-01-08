import React from 'react';
import { db } from '../services/firebase';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';

export default function TodoItem({ todo }) {
  const toggleComplete = async () => {
    await updateDoc(doc(db, 'todos', todo.id), {
      completed: !todo.completed
    });
  };

  const deleteTodo = async () => {
    await deleteDoc(doc(db, 'todos', todo.id));
  };

  return (
    <li className={`flex items-center justify-between p-2 rounded-lg mb-2 ${todo.completed ? 'bg-gray-200' : 'bg-gray-100'}`}>
      <p 
        onClick={toggleComplete} 
        className={`cursor-pointer ${todo.completed ? 'line-through text-gray-500' : ''}`}
      >
        {todo.text}
      </p>
      <button onClick={deleteTodo} className="text-red-500 hover:text-red-700">
        削除
      </button>
    </li>
  );
}

