import React from 'react';
import JoinUs from './JoinUs';

const JoinUsDemo: React.FC = () => {
  const handleJoinClick = () => {
    alert('Welcome to the tribe! 🚀');
  };

  return (
    <div style={{ 
      minHeight: '300vh', 
      background: 'linear-gradient(to bottom, #1a1a2e, #16213e, #0f3460)',
      position: 'relative'
    }}>
      {/* Some content before the JoinUs section */}
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: 'white',
        fontSize: '24px',
        fontFamily: 'JetBrains Mono, monospace'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1>SciCo Portal Demo</h1>
          <p style={{ opacity: 0.7, marginTop: '20px', fontSize: '18px' }}>
            Scroll down to experience the cinematic black hole sequence
          </p>
          <p style={{ opacity: 0.5, marginTop: '40px', fontSize: '14px' }}>
            Visit <a href="/" style={{ color: '#6FE7FF' }}>main site</a> or continue scrolling ↓
          </p>
        </div>
      </div>
      
      {/* Spacer content */}
      <div style={{ 
        height: '50vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: 'rgba(255,255,255,0.6)',
        fontSize: '16px',
        fontFamily: 'JetBrains Mono, monospace'
      }}>
        <p>Keep scrolling... the portal awaits</p>
      </div>
      
      {/* The JoinUs section */}
      <JoinUs onJoinClick={handleJoinClick} />
      
      {/* Content after to test scroll restoration */}
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: 'white',
        fontSize: '18px',
        fontFamily: 'JetBrains Mono, monospace',
        background: '#000'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2>Welcome to the tribe! 🚀</h2>
          <p style={{ opacity: 0.7, marginTop: '20px' }}>
            Scroll should be restored now
          </p>
        </div>
      </div>
    </div>
  );
};

export default JoinUsDemo;