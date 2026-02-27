import Link from 'next/link';
import { useRouter } from 'next/router';
import { useStore } from '../pages/_app';

export default function Navbar() {
  const { store } = useStore();
  const router = useRouter();
  const chips = store?.chips || 0;
  const chipValue = (chips * 0.05).toFixed(2);

  return (
    <nav className="nav">
      <Link href="/" className="nav-logo">♠ Royal Flush</Link>
      <ul className="nav-links">
        {[
          { href: '/', label: 'Lobby' },
          { href: '/games/blackjack', label: 'Blackjack' },
          { href: '/games/roulette', label: 'Roulette' },
          { href: '/games/poker', label: 'Poker' },
          { href: '/games/baccarat', label: 'Baccarat' },
          { href: '/leaderboard', label: 'History' },
          { href: '/rewards', label: 'Rewards' },
        ].map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className={router.pathname === href ? 'active' : ''}>{label}</Link>
          </li>
        ))}
      </ul>
      <div className="nav-right">
        <div className="chips-display">
          <span className="chip-icon">🟡</span>
          <span className="chip-amount">{chips.toLocaleString()}</span>
          <span className="chip-value">£{chipValue}</span>
        </div>
        {store?.username && (
          <span style={{color:'var(--text-dim)', fontSize:'0.85rem'}}>{store.username}</span>
        )}
      </div>
    </nav>
  );
}
