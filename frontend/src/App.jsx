import React, { useState } from 'react';
import { LayoutDashboard, Users, MessageSquare, Calendar, Settings } from 'lucide-react';
import LogInteractionScreen from './components/LogInteractionScreen';

function App() {
  const [activeTab, setActiveTab] = useState('log');

  return (
    <div className="App">
      <div className="sidebar">
        <div>
          <h1>AI CRM <span style={{color: "var(--text-secondary)", fontSize: "0.8rem", display: "block"}}>HCP Module</span></h1>
          
          <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </div>
          <div className={`nav-item ${activeTab === 'log' ? 'active' : ''}`} onClick={() => setActiveTab('log')}>
            <MessageSquare size={20} />
            <span>Log Interaction</span>
          </div>
          <div className={`nav-item ${activeTab === 'doctors' ? 'active' : ''}`} onClick={() => setActiveTab('doctors')}>
            <Users size={20} />
            <span>Doctors (HCPs)</span>
          </div>
          <div className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`} onClick={() => setActiveTab('calendar')}>
            <Calendar size={20} />
            <span>Follow-ups</span>
          </div>
        </div>
        
        <div style={{marginTop: "auto"}}>
          <div className="nav-item">
            <Settings size={20} />
            <span>Settings</span>
          </div>
        </div>
      </div>
      
      <div className="main-content">
        {activeTab === 'log' && <LogInteractionScreen />}
        {activeTab !== 'log' && (
          <div style={{display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)'}}>
            <h2>Module coming soon...</h2>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
