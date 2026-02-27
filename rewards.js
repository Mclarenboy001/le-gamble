import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import { useStore } from './_app';
import { getState, claimDaily, canClaimDaily, recordWheelSpin, getWheelSpinsToday, addChips } from '../lib/store';
import { spinWheel } from '../lib/games';
import AdPlayer from '../components/AdPlayer';

const PRIZES = [
  { label:'1 Chip', color:'#c0392b', textColor:'white' },
  { label:'2 Chips', color:'#2980b9', textColor:'white' },
  { label:'5 Chips', color:'#27ae60', textColor:'white' },
  { label:'10 Chips', color:'#8e44ad', textColor:'white' },
  { label:'25 Chips', color:'#e67e22', textColor:'white' },
  { label:'50 Chips', color:'#c9a84c', textColor:'#1a0e00' },
  { label:'100 Chips', color:'#e74c3c', textColor:'white' },
  { label:'Ad Skip', color:'#1abc9c', textColor:'white' },
];

function WheelCanvas({ spinning, targetIdx, onDone }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(0);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = 300; canvas.width = size; canvas.height = size;
    const cx = size/2, cy = size/2, r = size/2-6;
    const seg = (2*Math.PI)/PRIZES.length;

    const draw = (angle) => {
      ctx.clearRect(0,0,size,size);
      PRIZES.forEach((p,i) => {
        const s = i*seg+angle-Math.PI/2, e = s+seg;
        ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,s,e);
        ctx.fillStyle = p.color; ctx.fill();
        ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2; ctx.stroke();
        ctx.save(); ctx.translate(cx,cy); ctx.rotate(s+seg/2); ctx.translate(r*0.68,0);
        ctx.rotate(-s-seg/2+Math.PI/2); ctx.fillStyle=p.textColor;
        ctx.font='bold 11px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(p.label,0,0); ctx.restore();
      });
      ctx.beginPath(); ctx.arc(cx,cy,20,0,Math.PI*2);
      ctx.fillStyle='#c9a84c'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx,cy,r+3,0,Math.PI*2);
      ctx.strokeStyle='#c9a84c'; ctx.lineWidth=4; ctx.stroke();
    };

    if (spinning && targetIdx !== null) {
      const target = -(targetIdx*seg); const extra = 6*Math.PI*2;
      const start = angleRef.current;
      const diff = (target-start%(Math.PI*2)+Math.PI*4)%(Math.PI*2);
      const total = extra+diff, t0 = performance.now();
      const animate = (now) => {
        const p = Math.min((now-t0)/4500,1), e = 1-Math.pow(1-p,4);
        angleRef.current = start+total*e; draw(angleRef.current);
        if(p<1) animRef.current=requestAnimationFrame(animate); else onDone?.();
      };
      animRef.current = requestAnimationFrame(animate);
    } else { draw(angleRef.current); }
    return () => { if(animRef.current) cancelAnimationFrame(animRef.current); };
  }, [spinning, targetIdx]);

  return <canvas ref={canvasRef} style={{borderRadius:'50%', boxShadow:'0 0 30px rgba(201,168,76,0.25)'}} />;
}

export default function RewardsPage() {
  const { refresh } = useStore();
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');
  const [showAd, setShowAd] = useState(false);
  const [adType, setAdType] = useState('chips');
  const [spinning, setSpinning] = useState(false);
  const [wheelTarget, setWheelTarget] = useState(null);
  const [wheelPrize, setWheelPrize] = useState(null);
  const [spinsToday, setSpinsToday] = useState(() => getWheelSpinsToday());
  const [pendingPrize, setPendingPrize] = useState(null);

  const showMsg = (text, type='success') => { setMsg(text); setMsgType(type); setTimeout(() => setMsg(''), 4000); };

  const claim = () => {
    if (!canClaimDaily()) { showMsg('Already claimed today! Come back in 24 hours.', 'info'); return; }
    claimDaily(); refresh();
    showMsg('Claimed +20 chips (£1)!');
  };

  const doSpin = (watchedAd = false) => {
    const spins = getWheelSpinsToday();
    if (spins >= 1 && spins <= 3 && !watchedAd) { setAdType('spin'); setShowAd(true); return; }
    if (spins >= 4) {
      const s = getState();
      if (s.chips < 2) { showMsg('Need 2 chips to spin!', 'info'); return; }
      addChips(-2); refresh();
    }
    const prize = spinWheel();
    const idx = PRIZES.findIndex(p => p.label === prize.label);
    setPendingPrize(prize);
    setWheelTarget(idx >= 0 ? idx : 0);
    setWheelPrize(null);
    setSpinning(true);
  };

  const onWheelDone = () => {
    setSpinning(false);
    if (pendingPrize) {
      recordWheelSpin(pendingPrize.chips || 0);
      refresh();
      setSpinsToday(getWheelSpinsToday());
      setWheelPrize(pendingPrize);
    }
  };

  const onAdComplete = () => {
    setShowAd(false);
    if (adType === 'chips') { addChips(10); refresh(); showMsg('Earned +10 chips (50p)!'); }
    else if (adType === 'spin') { doSpin(true); }
  };

  const nextSpinCost = spinsToday === 0 ? 'Free' : spinsToday <= 3 ? 'Watch ad' : '2 chips';

  return (
    <>
      <Head><title>Rewards — Royal Flush</title></Head>
      <div className="page-container" style={{maxWidth:900}}>
        <h1 className="section-title">Rewards</h1>

        {msg && <div className={`alert alert-${msgType}`} style={{textAlign:'center', marginBottom:'1.5rem'}}>{msg}</div>}

        {showAd && (
          <div style={{marginBottom:'2rem'}}>
            <h3 style={{color:'var(--gold)', fontFamily:'Playfair Display, serif', marginBottom:'0.75rem'}}>
              {adType === 'chips' ? '📺 Watch Ad — Earn 10 chips' : '📺 Watch Ad — Unlock Spin'}
            </h3>
            <AdPlayer onComplete={onAdComplete} />
            <button className="btn btn-outline btn-sm" onClick={() => setShowAd(false)} style={{marginTop:'0.5rem'}}>Cancel</button>
          </div>
        )}

        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'1.5rem', marginBottom:'2rem'}}>
          <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'1.5rem'}}>
            <div style={{fontSize:'2.5rem', marginBottom:'0.5rem'}}>🎁</div>
            <h3 style={{fontFamily:'Playfair Display, serif', color:'var(--gold)', marginBottom:'0.5rem'}}>Daily Claim</h3>
            <p style={{color:'var(--text-dim)', fontSize:'0.9rem', marginBottom:'1rem'}}>Claim £1 worth of chips every 24 hours. <strong style={{color:'var(--gold)'}}>+20 chips</strong></p>
            <button className="btn btn-gold" onClick={claim}>🎁 Claim Free £1</button>
          </div>

          <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'1.5rem'}}>
            <div style={{fontSize:'2.5rem', marginBottom:'0.5rem'}}>📺</div>
            <h3 style={{fontFamily:'Playfair Display, serif', color:'var(--gold)', marginBottom:'0.5rem'}}>Watch Ads</h3>
            <p style={{color:'var(--text-dim)', fontSize:'0.9rem', marginBottom:'1rem'}}>Unlimited. Each ad = 50p worth of chips. <strong style={{color:'var(--gold)'}}>+10 chips</strong></p>
            <button className="btn btn-outline" onClick={() => { setAdType('chips'); setShowAd(true); }}>📺 Watch Ad (+10 chips)</button>
          </div>

          <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'1.5rem'}}>
            <div style={{fontSize:'2.5rem', marginBottom:'0.5rem'}}>💰</div>
            <h3 style={{fontFamily:'Playfair Display, serif', color:'var(--gold)', marginBottom:'0.5rem'}}>Chip Values</h3>
            <div style={{color:'var(--text-dim)', fontSize:'0.9rem', lineHeight:1.8}}>
              <div>1 chip = <strong style={{color:'var(--text)'}}>£0.05</strong></div>
              <div>20 chips = <strong style={{color:'var(--text)'}}>£1.00</strong></div>
              <div>100 chips = <strong style={{color:'var(--text)'}}>£5.00</strong></div>
            </div>
          </div>
        </div>

        <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'2rem', textAlign:'center'}}>
          <h3 style={{fontFamily:'Playfair Display, serif', color:'var(--gold)', fontSize:'1.5rem', marginBottom:'0.5rem'}}>🎡 Prize Wheel</h3>
          <p style={{color:'var(--text-dim)', marginBottom:'1.5rem', fontSize:'0.9rem'}}>Win 1–100 chips or an Ad Skip!</p>
          <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'1.5rem'}}>
            <div className="wheel-container">
              <div className="wheel-pointer" />
              <WheelCanvas spinning={spinning} targetIdx={wheelTarget} onDone={onWheelDone} />
            </div>
            {wheelPrize && (
              <div className="outcome-banner win animate-fadein" style={{maxWidth:320}}>
                🎉 You won: {wheelPrize.label}!
              </div>
            )}
            <div style={{color:'var(--text-dim)', fontSize:'0.85rem'}}>
              Today: <strong style={{color:'var(--gold)'}}>{spinsToday} spins used</strong> · Next spin: <strong style={{color: nextSpinCost==='Free'?'#7dff9e':nextSpinCost==='Watch ad'?'#88ccff':'var(--gold)'}}>{nextSpinCost}</strong>
            </div>
            <div style={{color:'var(--text-dim)', fontSize:'0.8rem'}}>Spin 1: Free · Spins 2–4: Watch ad · Spins 5+: 2 chips</div>
            <button className="btn btn-gold btn-lg" onClick={() => doSpin(false)} disabled={spinning}>
              {spinning ? '🎡 Spinning...' : `🎡 Spin (${nextSpinCost})`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
