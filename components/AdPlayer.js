import { useState, useEffect, useRef } from 'react';

// Real video ad sources (free use / public domain)
const AD_SOURCES = [
  { url: 'https://www.w3schools.com/html/mov_bbb.mp4', title: 'Big Buck Bunny' },
  { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', title: 'Elephants Dream' },
  { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', title: 'For Bigger Blazes' },
  { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', title: 'For Bigger Escapes' },
];

export default function AdPlayer({ onComplete, canSkip = false, onSkip }) {
  const videoRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [completed, setCompleted] = useState(false);
  const [adSrc] = useState(() => AD_SOURCES[Math.floor(Math.random() * AD_SOURCES.length)]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setCompleted(true);
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="ad-container" style={{position:'relative', background:'#000', borderRadius:8, overflow:'hidden'}}>
      <video 
        ref={videoRef}
        src={adSrc.url}
        autoPlay 
        muted 
        style={{width:'100%', maxHeight:240, display:'block'}}
        onEnded={() => { setCompleted(true); onComplete?.(); }}
      />
      <div style={{
        position:'absolute', top:8, right:8,
        background:'rgba(0,0,0,0.8)', padding:'4px 10px',
        borderRadius:4, color:'white', fontSize:'0.8rem',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        {completed ? '✓ Done' : `Ad • ${timeLeft}s`}
      </div>
      <div style={{
        position:'absolute', bottom:8, left:8,
        background:'rgba(0,0,0,0.6)', padding:'3px 8px',
        borderRadius:3, color:'rgba(255,255,255,0.6)', fontSize:'0.7rem'
      }}>
        Advertisement — +10 chips
      </div>
      {(canSkip || completed) && (
        <button
          className="btn btn-gold btn-sm"
          style={{position:'absolute', bottom:8, right:8}}
          onClick={() => { setCompleted(true); onSkip?.(); }}
        >
          {completed ? 'Claim Reward' : 'Skip ▶'}
        </button>
      )}
    </div>
  );
}
