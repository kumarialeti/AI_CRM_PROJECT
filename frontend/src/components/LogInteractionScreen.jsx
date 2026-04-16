import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addInteraction } from '../store/interactionSlice';
import { clearExtractedData } from '../store/chatSlice';
import ChatInterface from './ChatInterface';
import { Mic, Search, PlusCircle, Sparkles } from 'lucide-react';

const LogInteractionScreen = () => {
  const dispatch = useDispatch();
  const extractedData = useSelector((state) => state.chat.extractedData);
  const [autoFilledFields, setAutoFilledFields] = useState({});

  const [formData, setFormData] = useState({
    hcp_name: '',
    interaction_type: 'Meeting',
    date: new Date().toISOString().split('T')[0].split('-').reverse().join('-'),
    time: new Date().toTimeString().slice(0, 5),
    attendees: '',
    topics_discussed: '',
    sentiment: 'Neutral',
    outcomes: '',
    follow_up_actions: '',
  });

  const [materialsShared, setMaterialsShared] = useState([]);
  const [samplesDistributed, setSamplesDistributed] = useState([]);
  const [suggestedFollowups, setSuggestedFollowups] = useState([]);
  const [materialInput, setMaterialInput] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [showMaterialInput, setShowMaterialInput] = useState(false);
  const [showSampleInput, setShowSampleInput] = useState(false);

  // Auto-fill from AI extracted data
  useEffect(() => {
    if (extractedData) {
      const filled = {};
      const newFormData = { ...formData };

      if (extractedData.hcp_name) {
        newFormData.hcp_name = extractedData.hcp_name;
        filled.hcp_name = true;
      }
      if (extractedData.interaction_type) {
        newFormData.interaction_type = extractedData.interaction_type;
        filled.interaction_type = true;
      }
      if (extractedData.topics_discussed) {
        newFormData.topics_discussed = extractedData.topics_discussed;
        filled.topics_discussed = true;
      }
      if (extractedData.sentiment) {
        newFormData.sentiment = extractedData.sentiment;
        filled.sentiment = true;
      }
      if (extractedData.outcomes) {
        newFormData.outcomes = extractedData.outcomes;
        filled.outcomes = true;
      }
      if (extractedData.follow_up_actions) {
        newFormData.follow_up_actions = extractedData.follow_up_actions;
        filled.follow_up_actions = true;
      }
      if (extractedData.attendees && extractedData.attendees.length > 0) {
        newFormData.attendees = extractedData.attendees.join(', ');
        filled.attendees = true;
      }

      setFormData(newFormData);

      if (extractedData.materials_shared && extractedData.materials_shared.length > 0) {
        setMaterialsShared(prev => [...new Set([...prev, ...extractedData.materials_shared])]);
        filled.materials_shared = true;
      }
      if (extractedData.samples_distributed && extractedData.samples_distributed.length > 0) {
        setSamplesDistributed(prev => [...new Set([...prev, ...extractedData.samples_distributed])]);
        filled.samples_distributed = true;
      }
      if (extractedData.suggested_followups && extractedData.suggested_followups.length > 0) {
        setSuggestedFollowups(extractedData.suggested_followups);
      }

      setAutoFilledFields(filled);
      // Clear the highlight after 2 seconds
      setTimeout(() => setAutoFilledFields({}), 2000);
      dispatch(clearExtractedData());
    }
  }, [extractedData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(addInteraction({
      doctor_name: formData.hcp_name,
      discussion_topic: formData.topics_discussed,
      medicines_discussed: samplesDistributed.join(', '),
      notes: `Type: ${formData.interaction_type} | Sentiment: ${formData.sentiment} | Outcomes: ${formData.outcomes} | Follow-ups: ${formData.follow_up_actions}`,
    }));
    // Reset form
    setFormData({
      hcp_name: '',
      interaction_type: 'Meeting',
      date: new Date().toISOString().split('T')[0].split('-').reverse().join('-'),
      time: new Date().toTimeString().slice(0, 5),
      attendees: '',
      topics_discussed: '',
      sentiment: 'Neutral',
      outcomes: '',
      follow_up_actions: '',
    });
    setMaterialsShared([]);
    setSamplesDistributed([]);
    setSuggestedFollowups([]);
    alert("Interaction logged successfully!");
  };

  const addMaterial = () => {
    if (materialInput.trim()) {
      setMaterialsShared(prev => [...prev, materialInput.trim()]);
      setMaterialInput('');
      setShowMaterialInput(false);
    }
  };

  const addSample = () => {
    if (sampleInput.trim()) {
      setSamplesDistributed(prev => [...prev, sampleInput.trim()]);
      setSampleInput('');
      setShowSampleInput(false);
    }
  };

  const removeMaterial = (idx) => setMaterialsShared(prev => prev.filter((_, i) => i !== idx));
  const removeSample = (idx) => setSamplesDistributed(prev => prev.filter((_, i) => i !== idx));

  const afClass = (field) => autoFilledFields[field] ? 'auto-filled' : '';

  return (
    <div style={{height: "100%", display: "flex", flexDirection: "column"}}>
      <div className="header">
        <h2>Log HCP Interaction</h2>
      </div>

      <div className="dual-layout">
        {/* Left Side: Interaction Details Form */}
        <div className="panel panel-form">
          <div style={{padding: "1.25rem", height: "100%", overflowY: "auto"}}>
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Interaction Details</legend>

              <form onSubmit={handleSubmit}>
                {/* Row 1: HCP Name + Interaction Type */}
                <div className="form-row">
                  <div className="form-group">
                    <label>HCP Name</label>
                    <input
                      type="text"
                      className={`form-input ${afClass('hcp_name')}`}
                      name="hcp_name"
                      value={formData.hcp_name}
                      onChange={handleChange}
                      placeholder="Search or select HCP..."
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Interaction Type</label>
                    <select
                      className={`form-select ${afClass('interaction_type')}`}
                      name="interaction_type"
                      value={formData.interaction_type}
                      onChange={handleChange}
                    >
                      <option value="Meeting">Meeting</option>
                      <option value="Call">Call</option>
                      <option value="Email">Email</option>
                      <option value="Conference">Conference</option>
                    </select>
                  </div>
                </div>

                {/* Row 2: Date + Time */}
                <div className="form-row">
                  <div className="form-group">
                    <label>Date</label>
                    <input
                      type="text"
                      className="form-input"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      placeholder="DD-MM-YYYY"
                    />
                  </div>
                  <div className="form-group">
                    <label>Time</label>
                    <input
                      type="text"
                      className="form-input"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      placeholder="HH:MM"
                    />
                  </div>
                </div>

                {/* Attendees */}
                <div className="form-group">
                  <label>Attendees</label>
                  <input
                    type="text"
                    className={`form-input ${afClass('attendees')}`}
                    name="attendees"
                    value={formData.attendees}
                    onChange={handleChange}
                    placeholder="Enter names or search..."
                  />
                </div>

                {/* Topics Discussed */}
                <div className="form-group">
                  <label>Topics Discussed</label>
                  <textarea
                    className={`form-input ${afClass('topics_discussed')}`}
                    name="topics_discussed"
                    value={formData.topics_discussed}
                    onChange={handleChange}
                    placeholder="Enter key discussion points..."
                    rows={2}
                  />
                </div>

                {/* Voice Note Button */}
                <button type="button" className="voice-note-btn">
                  <Sparkles size={13} /> Summarize from Voice Note (Requires Consent)
                </button>

                {/* Materials Shared / Samples Distributed */}
                <div style={{marginTop: "1rem"}}>
                  <div className="section-label">Materials Shared / Samples Distributed</div>

                  {/* Materials Shared */}
                  <div className="material-box">
                    <div className="material-header">
                      <span className="material-title">Materials Shared</span>
                      <button type="button" className="material-btn" onClick={() => setShowMaterialInput(!showMaterialInput)}>
                        <Search size={12} /> Search/Add
                      </button>
                    </div>
                    {showMaterialInput && (
                      <div style={{display: 'flex', gap: '0.35rem', marginBottom: '0.35rem'}}>
                        <input
                          type="text"
                          className="form-input"
                          value={materialInput}
                          onChange={(e) => setMaterialInput(e.target.value)}
                          placeholder="Add material..."
                          style={{fontSize: '0.78rem', padding: '0.35rem 0.5rem'}}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMaterial())}
                        />
                      </div>
                    )}
                    {materialsShared.length === 0 ? (
                      <span className="material-empty">No materials added.</span>
                    ) : (
                      <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.25rem'}}>
                        {materialsShared.map((m, i) => (
                          <span key={i} className="material-tag">
                            {m}
                            <button className="material-tag-remove" onClick={() => removeMaterial(i)}>×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Samples Distributed */}
                  <div className="material-box">
                    <div className="material-header">
                      <span className="material-title">Samples Distributed</span>
                      <button type="button" className="material-btn" onClick={() => setShowSampleInput(!showSampleInput)}>
                        <PlusCircle size={12} /> Add Sample
                      </button>
                    </div>
                    {showSampleInput && (
                      <div style={{display: 'flex', gap: '0.35rem', marginBottom: '0.35rem'}}>
                        <input
                          type="text"
                          className="form-input"
                          value={sampleInput}
                          onChange={(e) => setSampleInput(e.target.value)}
                          placeholder="Add sample..."
                          style={{fontSize: '0.78rem', padding: '0.35rem 0.5rem'}}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSample())}
                        />
                      </div>
                    )}
                    {samplesDistributed.length === 0 ? (
                      <span className="material-empty">No samples added.</span>
                    ) : (
                      <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.25rem'}}>
                        {samplesDistributed.map((s, i) => (
                          <span key={i} className="material-tag">
                            {s}
                            <button className="material-tag-remove" onClick={() => removeSample(i)}>×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* HCP Sentiment */}
                <div className="form-group" style={{marginTop: "0.75rem"}}>
                  <label>Observed/Inferred HCP Sentiment</label>
                  <div className="sentiment-group">
                    {[
                      { value: 'Positive', emoji: '😊' },
                      { value: 'Neutral', emoji: '😐' },
                      { value: 'Negative', emoji: '😞' },
                    ].map((opt) => (
                      <div
                        key={opt.value}
                        className={`sentiment-option ${formData.sentiment === opt.value ? 'active' : ''}`}
                        onClick={() => setFormData({...formData, sentiment: opt.value})}
                      >
                        <div className="sentiment-radio" />
                        <span className="sentiment-emoji">{opt.emoji}</span>
                        <span>{opt.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Outcomes */}
                <div className="form-group">
                  <label>Outcomes</label>
                  <textarea
                    className={`form-input ${afClass('outcomes')}`}
                    name="outcomes"
                    value={formData.outcomes}
                    onChange={handleChange}
                    placeholder="Key outcomes or agreements..."
                    rows={2}
                  />
                </div>

                {/* Follow-up Actions */}
                <div className="form-group">
                  <label>Follow-up Actions</label>
                  <textarea
                    className={`form-input ${afClass('follow_up_actions')}`}
                    name="follow_up_actions"
                    value={formData.follow_up_actions}
                    onChange={handleChange}
                    placeholder="Enter next steps or tasks..."
                    rows={2}
                  />
                </div>

                {/* AI Suggested Follow-ups */}
                {suggestedFollowups.length > 0 && (
                  <div className="ai-suggestions">
                    <div className="ai-suggestions-label">AI Suggested Follow-ups:</div>
                    {suggestedFollowups.map((item, idx) => (
                      <div
                        key={idx}
                        className="ai-suggestion-item"
                        onClick={() => {
                          setFormData(prev => ({
                            ...prev,
                            follow_up_actions: prev.follow_up_actions
                              ? prev.follow_up_actions + '\n• ' + item
                              : '• ' + item
                          }));
                        }}
                      >
                        <span className="ai-suggestion-bullet">→</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button type="submit" className="btn-primary" style={{marginTop: "1.25rem"}}>
                  Save Interaction
                </button>
              </form>
            </fieldset>
          </div>
        </div>

        {/* Right Side: AI Chat Panel */}
        <div className="panel panel-chat">
          <div className="ai-panel-header">
            <div className="ai-panel-icon">🤖</div>
            <div>
              <div className="ai-panel-title">AI Assistant</div>
              <div className="ai-panel-subtitle">Log interaction via chat</div>
            </div>
          </div>
          <ChatInterface />
        </div>
      </div>
    </div>
  );
};

export default LogInteractionScreen;
