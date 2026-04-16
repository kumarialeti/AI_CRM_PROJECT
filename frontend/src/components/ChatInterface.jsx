import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage } from '../store/chatSlice';
import { Send, Loader2, Sparkles } from 'lucide-react';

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
        {messages.length === 0 && (
          <div className="chat-placeholder">
            Log interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy, positive sentiment, shared brochure") or ask for help.
          </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.sender}`}>
            {msg.sender === 'ai' ? (
              <span className="agent-label">Agent</span>
            ) : null}
            {msg.text}
          </div>
        ))}
        {status === 'loading' && (
          <div className="message ai">
            <span className="agent-label">Agent</span>
            <span className="pulse" style={{display: "flex", alignItems: "center", gap: "0.4rem"}}>
              <Loader2 size={14} className="spin" /> Processing request...
            </span>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="chat-input-wrapper">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe interaction..." 
          className="form-input" 
          disabled={status === 'loading'}
        />
        <button type="submit" className="log-btn" disabled={status === 'loading' || !input.trim()}>
          <Sparkles size={14} /> Log
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;
