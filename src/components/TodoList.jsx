import React, { useState, useEffect } from 'react';
import { db, auth } from '../services/firebase.js';
import { collection, query, onSnapshot, where, doc, updateDoc, deleteDoc } from 'firebase/firestore';

export default function TodoList() {
  const [projects, setProjects] = useState([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      // ユーザーのuidと一致する時、'todos'を呼ぶ
      const q = query(collection(db, 'todos'), where("uid", "==", user.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        let itemsArray = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        // 時間順に
        itemsArray.sort((a, b) => (a.timestamp?.toMillis() || 0) - (b.timestamp?.toMillis() || 0));
        setProjects(itemsArray);
      }, (error) => {
        console.error("Firestore呼ぶ：", error);
      });
      return () => unsubscribe();
    }
  }, [user]);

  // folder削除
  const deleteProject = async (id) => {
    if(window.confirm("このフォルダを削除しますか？")) {
      try {
        await deleteDoc(doc(db, 'todos', id));
      } catch (error) {
        console.error("フォルダ削除エラー:", error);
      }
    }
  };

  return (
    <div className="space-y-4">
      {projects.map((project) => (
        <ProjectFolder key={project.id} project={project} onDelete={deleteProject} />
      ))}
      
      {projects.length === 0 && (
        <div className="text-center py-10 text-gray-400">
          <p>新しいプロジェクトを追加してください。</p>
        </div>
      )}
    </div>
  );
}

function ProjectFolder({ project, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  // タスクのtipを表示管理state
  const [activeTipIndex, setActiveTipIndex] = useState(null);

  // タスク完了
  const toggleItemComplete = async (e, idx) => {
    e.stopPropagation();
    const newItems = [...project.items];
    newItems[idx].completed = !newItems[idx].completed;
    
    try {
      await updateDoc(doc(db, 'todos', project.id), { items: newItems });
    } catch (error) {
      console.error("updateエラー:", error);
    }
  };

  // tipトーグル
  const toggleTip = (idx) => {
    setActiveTipIndex(activeTipIndex === idx ? null : idx);
  };

  // プロジェクトの％
  const completedCount = project.items?.filter(i => i.completed).length || 0;
  const totalCount = project.items?.length || 0;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden transition-shadow hover:shadow-md">
      {/* フォルダーヘッダー */}
      <div 
        className="p-4 bg-gray-50 flex items-center justify-between cursor-pointer select-none" 
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{isOpen ? '📂' : '📁'}</span>
          <div>
            <h3 className="font-bold text-gray-800">{project.title}</h3>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-24 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-green-500 h-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <span className="text-[10px] text-gray-500 font-medium">{progress}%</span>
            </div>
          </div>
        </div>
        <span className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </div>

      {/* フォルダー内　タスクリスト */}
      {isOpen && (
        <div className="p-2 bg-white border-t border-gray-100">
          <ul className="space-y-1">
            {project.items?.map((item, idx) => (
              <div key={idx} className="group">
                <li 
                  className={`flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors ${item.completed ? 'opacity-50' : ''}`}
                  onClick={() => toggleTip(idx)}
                >
                  {/* 完了チェック */}
                  <div 
                    className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${item.completed ? 'bg-green-500 border-green-500' : 'border-gray-300 bg-white'}`}
                    onClick={(e) => toggleItemComplete(e, idx)}
                  >
                    {item.completed && <span className="text-white text-[10px]">✓</span>}
                  </div>
                  
                  {/* タスクテキスト */}
                  <span className={`flex-1 text-sm ${item.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {item.text}
                  </span>
                  
                  {/* tipアイコン */}
                  {item.tips && (
                    <span className="text-[9px] px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded font-bold tracking-tighter">
                      TIPS
                    </span>
                  )}
                </li>
                
                {/* tip欄 */}
                {activeTipIndex === idx && item.tips && (
                  <div className="ml-8 mr-2 mb-3 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-900 animate-fadeIn">
                    <div className="font-bold mb-1 flex items-center gap-1.5 text-blue-700">
                      <span role="img" aria-label="bulb">💡</span> 
                      <span>アドバイス & 方法</span>
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">{item.tips}</p>
                  </div>
                )}
              </div>
            ))}
          </ul>
          
          {/*　フォルダー管理 */}
          <div className="mt-3 pt-2 border-t border-gray-100 flex justify-end">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete(project.id);
              }} 
              className="text-[10px] text-gray-400 hover:text-red-500 transition-colors"
            >
              🗑️ このフォルダを削除
            </button>
          </div>
        </div>
      )}
    </div>
  );
}