import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage } from '../store/chatSlice';
import { Send, Loader2 } from 'lucide-react';

const ChatInterface = () => {
  const [input, setInput] = useState('');
  const dispatch = useDispatch();
  const { messages, status } = useSelector((state) => state.chat);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    dispatch(sendMessage(input));
    setInput('');
  };

  return (
    <div className="chat-container">
      <div className="chat-messages" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.sender}`}>
            {msg.sender === 'ai' ? (
              <span style={{fontWeight: 600, color: "var(--accent-primary)", display: "block", marginBottom: "4px"}}>Agent</span>
            ) : null}
            {msg.text}
          </div>
        ))}
        {status === 'loading' && (
          <div className="message ai">
            <span style={{fontWeight: 600, color: "var(--accent-primary)", display: "block", marginBottom: "4px"}}>Agent</span>
            <span className="pulse" style={{display: "flex", alignItems: "center", gap: "0.5rem"}}>
              <Loader2 size={16} className="spin" /> Processing request...
            </span>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="chat-input-wrapper">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. I met Dr. Kumar and discussed diabetes drug." 
          className="form-input" 
          disabled={status === 'loading'}
        />
        <button type="submit" className="submit-chat-btn" disabled={status === 'loading' || !input.trim()}>
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;
