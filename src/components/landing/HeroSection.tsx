import { Link, useLocation } from 'react-router-dom';
import counterImage from '../../assets/landing/counter.webp';

export function HeroSection() {
  const location = useLocation();

  return (
    <section className="jb-hero" id="home" aria-labelledby="landing-title">
      {/* The price tag hangs from its cord and runs off the right edge of the page. */}
      <svg className="jb-hero__tag" viewBox="0 0 2400 640" aria-hidden="true" focusable="false">
        <path
          className="jb-hero__tag-shape"
          fillRule="evenodd"
          d="M212 0H2400V640H212Q176 640 155 611L14 354Q-5 320 14 286L155 29Q176 0 212 0ZM86 284a36 36 0 1 0 0 72 36 36 0 0 0 0-72Z"
        />
        <path className="jb-hero__cord" d="M88 296C74 180 118 40 96 -260" />
      </svg>
      <div className="jb-hero__copy">
        <h1 id="landing-title">
          <span>Internal</span> <span>Sales Record</span> <span>System</span>
        </h1>
        <p>
          An internal platform for recording daily sales, monitoring inventory, and generating
          business reports for JB&nbsp;STORE.
        </p>
        <Link className="jb-button" to="/login" state={{ backgroundLocation: location }}>
          Log in
        </Link>
      </div>
      <img
        className="jb-hero__counter"
        src={counterImage}
        width="1600"
        height="1232"
        alt="A laptop showing the JB STORE sales counter, with a barcode scanner plugged into its USB port and a mouse beside it"
        fetchPriority="high"
      />
    </section>
  );
}
