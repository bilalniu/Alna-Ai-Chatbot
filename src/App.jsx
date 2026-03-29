import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [userInput, setUserInput] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');

  // On first load, set or retrieve a session ID for the user
  useEffect(() => {
    let storedId = localStorage.getItem('sessionId');
    if (!storedId) {
      storedId = Date.now().toString();  // simple unique ID (timestamp)
      localStorage.setItem('sessionId', storedId);
    }
    setSessionId(storedId);

    // Optionally, restore past chat from localStorage
    const storedChat = localStorage.getItem('chatLog');
    if (storedChat) {
      setChatLog(JSON.parse(storedChat));
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;  // ignore empty messages

    // Append the user's message to chat log (for immediate feedback)
    const newUserMessage = { role: 'user', text: userInput };
    setChatLog(prev => [...prev, newUserMessage]);
    setUserInput('');
    setLoading(true);

    try {
      // Send the message to our backend API
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: sessionId, message: userInput })
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const botMessage = { role: 'assistant', text: data.reply };
      // Update the chat log with Claude's response
      setChatLog(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error fetching chat response:', error);
      const errorMsg = { role: 'assistant', text: "Sorry, something went wrong." };
      setChatLog(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {chatLog.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            {msg.text}
          </div>
        ))}
        {loading && <div className="message assistant">Claude is typing...</div>}
      </div>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={userInput}
          onChange={e => setUserInput(e.target.value)}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>Send</button>
      </form>
    </div>
  );
}

export default App;
