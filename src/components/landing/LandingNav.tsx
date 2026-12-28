import { Link, useLocation } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export function LandingNav() {
  const location = useLocation();

  return (
    <header className="jb-nav">
      <BrandMark />
      <nav aria-label="Main navigation">
        <a href="#home">Home</a>
        <a href="#contact">Contact</a>
        <Link className="jb-nav__login" to="/login" state={{ backgroundLocation: location }}>
          Log in
        </Link>
      </nav>
    </header>
  );
}
