import developerPhoto from '../../assets/landing/developer.webp';
import { developerProfile } from './content';

const actions: Record<string, string> = {
  Phone: 'Call',
  Email: 'Email',
  'Facebook / Messenger': 'Message',
  Portfolio: 'Visit',
};

/** The developer's contacts: one large row per way to reach them. */
export function ContactSection() {
  return (
    <section className="jb-contact" id="contact" aria-labelledby="contact-title">
      <div className="jb-contact__intro">
        <h2 id="contact-title">Need help with the system?</h2>
        <p>Trouble logging in, a stock or sales question, or something new to add.</p>
        <div className="jb-contact__person">
          <img src={developerPhoto} alt="" width="480" height="480" loading="lazy" />
          <p>
            <strong>{developerProfile.name}</strong>
            <span>{developerProfile.role}</span>
          </p>
        </div>
      </div>
      <ul className="jb-contact__rows">
        {developerProfile.contacts.map((contact) => (
          <li key={contact.label}>
            <a
              href={contact.href}
              {...(contact.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
            >
              <span>
                <small>
                  {contact.label === 'Facebook / Messenger' ? 'Messenger' : contact.label}
                </small>
                {contact.value}
              </span>
              <b>{actions[contact.label] ?? 'Open'}</b>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
