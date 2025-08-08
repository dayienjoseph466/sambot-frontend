import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const savedMessages = localStorage.getItem('chatHistory');
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(messages));
  }, [messages]);

  const handleAsk = async () => {
    if (!question.trim()) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user', text: question, time };
    const updatedMessages = [...messages, userMsg];

    setMessages(updatedMessages);
    setQuestion('');
    setIsTyping(true);

    try {
      const res = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/chat`, { question });

      const botTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const botMsg = { sender: 'bot', text: res.data.reply, time: botTime };
      setMessages([...updatedMessages, botMsg]);
    } catch {
      const errorTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const errMsg = { sender: 'bot', text: "Something went wrong. Try again later.", time: errorTime };
      setMessages([...updatedMessages, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFeedback = (index, value) => {
    console.log(`Feedback on msg #${index}: ${value}`);
  };

  const clearHistory = () => {
    setMessages([]);
    localStorage.removeItem('chatHistory');
    setShowHistory(false);
  };

  const handleNewChat = () => {
    setMessages([]);
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        <img src="/bot-avatar.png" alt="Bot Avatar" className="bot-avatar" />
        <h1>SamBot</h1>
        <div className="header-actions">
          <button className="new-chat-btn" onClick={handleNewChat}>New Chat</button>
          <button className="history-btn" onClick={() => setShowHistory(true)}>Chat History</button>
        </div>
      </header>

      <div className="chat-box">
        {messages.length === 0 && (
          <div className="welcome-message">
            <h2>👋 Welcome to SamChat Bot</h2>
            <p>I'm here to help you with your questions. Ask me anything!</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.sender}`}>
            <span>{msg.text}</span>
            <div className="timestamp">{msg.time}</div>
            {msg.sender === 'bot' && (
              <div className="feedback-buttons">
                <button onClick={() => handleFeedback(index, 'up')}>👍</button>
                <button onClick={() => handleFeedback(index, 'down')}>👎</button>
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="chat-message bot typing-indicator">
            <span className="typing-text">SamBot is typing</span>
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        )}
      </div>

      <div className="chat-input">
        <input
          type="text"
          placeholder="Type your question..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
        />
        <button onClick={handleAsk}>Send</button>
      </div>

      {showHistory && (
        <div className="history-modal">
          <div className="history-content">
            <h2>Chat History</h2>
            <button className="close-btn" onClick={() => setShowHistory(false)}>✖</button>
            <div className="history-messages">
              {messages.map((msg, i) => (
                <div key={i} className={`history-item ${msg.sender}`}>
                  <span className="history-text">{msg.text}</span>
                  <div className="timestamp">{msg.time}</div>
                </div>
              ))}
            </div>
            <button onClick={clearHistory} className="clear-history-btn">Clear History</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
