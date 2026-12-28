import { Link } from 'react-router-dom';

/** The price tag with "JB" on it. */
export function BrandTag() {
  return (
    <svg viewBox="0 0 62 40" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M14 1h42a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H14a5 5 0 0 1-3.5-1.5L2.4 23a5 5 0 0 1 0-6l8.1-14.500A5 5 0 0 1 14 1ZM11 16.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z"
      />
      <text x="37.500" y="28.200" textAnchor="middle">
        JB
      </text>
    </svg>
  );
}

/** Text logo until the store has its own: "JB" on a price tag, then the word. */
export function BrandLogo() {
  return (
    <>
      <BrandTag />
      <span>STORE</span>
    </>
  );
}

export function BrandMark() {
  return (
    <Link className="jb-brand" to="/" aria-label="JB STORE home">
      <BrandLogo />
    </Link>
  );
}
