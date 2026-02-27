import '../styles/globals.css';
import { createContext, useContext, useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getState, setState } from '../lib/store';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

export default function App({ Component, pageProps }) {
  const [store, setStore] = useState(null);
  const [showNameModal, setShowNameModal] = useState(false);

  useEffect(() => {
    const s = getState();
    setStore(s);
    if (!s.username) setShowNameModal(true);
  }, []);

  const refresh = () => setStore(getState());

  const setName = (username) => {
    const s = setState({ username, chips: 100 });
    setStore(s);
    setShowNameModal(false);
  };

  if (!store) return null;

  return (
    <StoreContext.Provider value={{ store, refresh }}>
      <Navbar />
      {showNameModal && <NameModal onSet={setName} />}
      <Component {...pageProps} />
    </StoreContext.Provider>
  );
}

function NameModal({ onSet }) {
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) { setErr('At least 2 characters'); return; }
    onSet(name.trim());
  };
  return (
    <div className="modal-overlay">
      <div className="modal animate-fadein">
        <h2>♠ Welcome to Royal Flush</h2>
        <p style={{color:'var(--text-dim)', textAlign:'center', marginBottom:'1.5rem', fontSize:'0.95rem'}}>
          Enter a display name to get started.<br/>You will receive <strong style={{color:'var(--gold)'}}>100 free chips</strong>!
        </p>
        {err && <div className="alert alert-error">{err}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Your Name</label>
            <input value={name} onChange={e => setName(e.target.value)} autoFocus placeholder="e.g. LuckyAce" maxLength={20} />
          </div>
          <button type="submit" className="btn btn-gold" style={{width:'100%'}}>
            Enter the Casino
          </button>
        </form>
      </div>
    </div>
  );
}
