import React, { useState, useRef, useEffect } from 'react';
import { generateJsonTasks } from '../services/gemini.js';
import { db } from '../services/firebase.js';
import { useAuth } from '../contexts/AuthContext.js';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function ChatWindow() {
  const [inputValue, setInputValue] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingProject, setPendingProject] = useState(null);
  
  const { currentUser } = useAuth();
  
  // チャット画面スクロール
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, pendingProject, isLoading]);

  //　AIに送信
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || !currentUser) return;

    const userText = inputValue;
    // テキスト表示
    setChatHistory(prev => [...prev, { sender: 'user', text: userText }]);
    setIsLoading(true);
    setInputValue('');

    try {
      // AIに送信
      const aiResponse = await generateJsonTasks(userText, pendingProject ? JSON.stringify(pendingProject) : null);
      
      // AIの返信を記録
      setChatHistory(prev => [...prev, { sender: 'ai', text: aiResponse.ai_comment }]);

      // AIのタスク提案
      if (aiResponse.tasks && aiResponse.tasks.length > 0) {
        setPendingProject({
          title: aiResponse.title,
          tasks: aiResponse.tasks
        });
      }
    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { sender: 'ai', text: "申し訳ありません。エラーが発生しました。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Firebaseに保存
  const handleConfirmProject = async () => {
    if (!pendingProject || !currentUser) return;
    setIsLoading(true);
    try {
      // 'todos'にfolder追加
      await addDoc(collection(db, 'todos'), {
        title: pendingProject.title,
        type: 'folder',
        items: pendingProject.tasks.map(t => ({ 
          text: t.text, 
          tips: t.tips || "", 
          completed: false 
        })),
        timestamp: serverTimestamp(),
        uid: currentUser.uid,
      });
      setChatHistory(prev => [...prev, { sender: 'ai', text: `「${pendingProject.title}」を保存しました。` }]);
      setPendingProject(null); 
    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { sender: 'ai', text: "保存中にエラーが発生しました。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  //　修正要請ー＞入力欄にfocus
  const handleModifyFocus = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    // チャットコンテナ
    <div className="flex flex-col h-[600px] bg-gray-50 border border-gray-200 rounded-lg overflow-hidden shadow-sm">
      
      {/* 上段ヘッダー */}
      <div className="bg-white border-b border-gray-200 p-3 flex items-center justify-between">
        <h2 className="font-bold text-gray-700 text-sm">AIとスケジュール相談</h2>
        {isLoading && <span className="text-[10px] text-blue-500 animate-pulse font-medium">Thinking...</span>}
      </div>

      {/* チャットのやり取り欄 */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
      >
        {chatHistory.length === 0 && (
          <div className="text-center py-20 px-6">
            <p className="text-gray-400 text-sm leading-relaxed">
              計画したい内容を教えてください。<br/>
              (例: ２週間の情報概論のレポートがあります。進め方など手伝ってください、<br></br>ゲームと課題をやる1日スケジュールお願いします)
            </p>
          </div>
        )}

        {chatHistory.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
            <div className={`max-w-[80%] px-4 py-2 rounded-lg text-sm shadow-sm leading-relaxed ${
              msg.sender === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}

        {/* AIの提案カード */}
        {pendingProject && (
          <div className="p-4 bg-white border border-blue-200 rounded-lg shadow-sm animate-slideUp">
            <div className="flex items-center gap-2 mb-3 border-b border-gray-50 pb-2">
              <span className="text-base" role="img" aria-label="folder">📂</span>
              <h4 className="font-bold text-blue-800 text-sm truncate">{pendingProject.title}</h4>
            </div>
            
            <ul className="space-y-2 mb-4">
              {pendingProject.tasks.map((task, idx) => (
                <li key={idx} className="text-xs text-gray-600 bg-gray-50 p-2 rounded flex flex-col gap-1">
                  <div className="font-semibold text-gray-700 flex items-center gap-1.5">
                    <span className="w-1 h-1 bg-blue-400 rounded-full"></span>
                    {task.text}
                  </div>
                  {/* {task.tips} */}
                </li>
              ))}
            </ul>
            
            <div className="flex flex-col gap-2 pt-1">
              <button 
                onClick={handleConfirmProject} 
                className="w-full py-2 bg-blue-600 text-white rounded font-bold text-sm hover:bg-blue-700 transition-colors shadow-sm disabled:bg-gray-300"
                disabled={isLoading}
              >
                確定して追加
              </button>
              <div className="flex gap-2">
                <button 
                  onClick={handleModifyFocus}
                  className="flex-1 py-1.5 bg-gray-100 text-gray-600 rounded text-xs font-medium hover:bg-gray-200 transition-colors"
                  disabled={isLoading}
                >
                  修正をリクエスト
                </button>
                <button 
                  onClick={() => setPendingProject(null)} 
                  className="px-3 py-1.5 text-xs text-red-400 hover:bg-red-50 rounded transition-colors"
                  disabled={isLoading}
                >
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* チャット入力欄　*/}
      <div className="p-3 bg-white border-t border-gray-200">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="メッセージを入力..."
            className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition-all"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-blue-700 disabled:bg-gray-300 transition-colors shadow-sm"
            disabled={isLoading || !inputValue.trim()}
          >
            送信
          </button>
        </form>
      </div>
    </div>
  );
}