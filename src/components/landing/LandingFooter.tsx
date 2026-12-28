import { developerProfile, storeProfile } from './content';

export function LandingFooter() {
  return (
    <footer className="jb-footer">
      <p>
        © {new Date().getFullYear()} {storeProfile.name}
      </p>
      <p>Designed and developed by {developerProfile.name}</p>
    </footer>
  );
}
