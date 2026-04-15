import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addInteraction } from '../store/interactionSlice';
import ChatInterface from './ChatInterface';

const LogInteractionScreen = () => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    doctor_name: '',
    discussion_topic: '',
    medicines_discussed: '',
    notes: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(addInteraction(formData));
    setFormData({
      doctor_name: '',
      discussion_topic: '',
      medicines_discussed: '',
      notes: ''
    });
    alert("Interaction logged manually!");
  };

  return (
    <div style={{height: "100%", display: "flex", flexDirection: "column"}}>
      <div className="header">
        <h2>Log Interaction</h2>
        <p>Record your meeting with the HCP automatically via AI Chat or manually via Form.</p>
      </div>

      <div className="dual-layout">
        {/* Left Side: Manual Form */}
        <div className="panel">
          <h3 style={{marginBottom: "1.5rem"}}>Manual Entry Form</h3>
          <form onSubmit={handleSubmit} style={{display: "flex", flexDirection: "column", height: "100%"}}>
            <div className="form-group">
              <label>Doctor Name (HCP)</label>
              <input 
                type="text" 
                className="form-input" 
                name="doctor_name" 
                value={formData.doctor_name} 
                onChange={handleChange} 
                placeholder="e.g. Dr. Ramesh Kumar" 
                required 
              />
            </div>
            
            <div className="form-group">
              <label>Discussion Topic</label>
              <input 
                type="text" 
                className="form-input" 
                name="discussion_topic" 
                value={formData.discussion_topic} 
                onChange={handleChange} 
                placeholder="e.g. Diabetes management" 
                required 
              />
            </div>

            <div className="form-group">
              <label>Medicines Discussed</label>
              <input 
                type="text" 
                className="form-input" 
                name="medicines_discussed" 
                value={formData.medicines_discussed} 
                onChange={handleChange} 
                placeholder="e.g. Metformin" 
              />
            </div>

            <div className="form-group" style={{flex: 1}}>
              <label>Notes</label>
              <textarea 
                className="form-input" 
                name="notes" 
                value={formData.notes} 
                onChange={handleChange} 
                placeholder="Additional details..." 
                style={{height: "100%"}}
              />
            </div>

            <button type="submit" className="btn-primary" style={{marginTop: "auto"}}>
              Save Interaction
            </button>
          </form>
        </div>

        {/* Right Side: Chat AI Interface */}
        <div className="panel" style={{position: "relative", overflow: "hidden"}}>
            <div style={{position: "absolute", top: 0, left: 0, right: 0, padding: "1.5rem", background: "rgba(30, 41, 59, 0.9)", backdropFilter: "blur(5px)", zIndex: 10, borderBottom: "1px solid var(--glass-border)"}}>
              <h3>AI Assistant</h3>
            </div>
            <div style={{marginTop: "3rem", height: "calc(100% - 3rem)"}}>
              <ChatInterface />
            </div>
        </div>
      </div>
    </div>
  );
};

export default LogInteractionScreen;
