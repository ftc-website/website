// Newsletter sign-up. When the Brevo account is ready, set
// NEXT_PUBLIC_BREVO_FORM_URL to the form action URL Brevo provides
// (Contacts > Forms > Share > HTML) and the form will post there.
import { defaultLang, t, type Lang } from '@/lib/i18n';

const action = process.env.NEXT_PUBLIC_BREVO_FORM_URL;

export default function NewsletterForm({ lang = defaultLang }: { lang?: Lang }) {
  const d = t(lang).newsletter;
  return (
    <form action={action || undefined} method="post" target="_blank">
      <label htmlFor="nl-email" className="sr-only">{d.email}</label>
      <input id="nl-email" name="EMAIL" type="email" required placeholder={d.placeholder} autoComplete="email" />
      <button type="submit" className="btn btn-primary" style={{ border: 0 }} disabled={!action} title={action ? undefined : d.soon}>
        {d.subscribe}
      </button>
    </form>
  );
}
