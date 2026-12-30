import { Link } from 'react-router-dom';

// DRAFT — REQUIRES HUMAN REVIEW. Template text: have it reviewed against Nigerian law (NDPA 2023) before launch.
export function Terms() {
  return (
    <section className="page active legal">
      <div className="page-intro"><div className="eyebrow">The small print</div><h1>Terms &amp; conditions</h1><p>Last updated: November 2026</p></div>
      <h2>1. About this site</h2><p>DEMARK is a catalogue of websites, apps and designs built or curated by Mark Ohio. Each project page links to the actual product, which may be hosted elsewhere.</p>
      <h2>2. Using the site</h2><p>You may browse, share links and try the listed projects. Please do not misuse the site, attempt to disrupt it or access areas that are not public.</p>
      <h2>3. Third-party projects and downloads</h2><p>Projects may live on other websites or download hosts. Their own terms and privacy practices apply there. Only download from the buttons on the project page.</p>
      <h2>4. Reviews</h2><p>Reviews are public. Do not post abusive, unlawful or private information. Reviews that break these rules may be hidden or removed. Your email address, if you give one, is never shown publicly.</p>
      <h2>5. Support contributions</h2><p>Contributions are voluntary and, unless stated otherwise, non-refundable. Payments are handled by a payment provider; we do not store card details.</p>
      <h2>6. Liability</h2><p>Projects are provided "as is". To the extent the law allows, DEMARK is not liable for losses from using the site or the projects it lists.</p>
      <h2>7. Privacy</h2><p>See our <Link to="/privacy">privacy policy</Link> and <Link to="/cookies">cookie page</Link>. If you subscribe to the newsletter we store your email and consent so we can email you and honour unsubscribe requests.</p>
      <h2>8. Contact</h2><p>Questions? Use the contact links on the <Link to="/about#contact">About page</Link>.</p>
    </section>
  );
}

export function Cookies() {
  return (
    <section className="page active legal">
      <div className="page-intro"><div className="eyebrow">Your choices</div><h1>Cookies &amp; storage</h1><p>What this site saves on your device, and why.</p></div>
      <h2>Essential (always on)</h2><p>Your saved favourites and your cookie choice are kept in your browser. They never leave your device and the site needs them to do what you asked.</p>
      <h2>Analytics (only if you accept)</h2><p>If you accept, we record anonymous events in our own database: which pages and projects are viewed, which buttons are clicked, which website sent you here and your time zone (a rough region). We use a random session ID that disappears when you close the tab. There are no advertising trackers and we do not sell data.</p>
      <h2>Change your mind any time</h2><p>Turn analytics on or off at any time in the cookie settings on the <Link to="/about#cookies">About page</Link>. Turning it off stops all further tracking.</p>
    </section>
  );
}

export function Privacy() {
  return (
    <section className="page active legal">
      <div className="page-intro"><div className="eyebrow">Your data</div><h1>Privacy policy</h1><p>Last updated: December 2026</p></div>
      <h2>Who we are</h2><p>DEMARK is a catalogue of digital projects run by Mark Ohio in Nigeria. You can reach us through the contact links on the <Link to="/about#contact">About page</Link>.</p>
      <h2>What we collect, and why</h2>
      <p><b>Reviews.</b> The name you choose, your review and, optionally, your email. Reviews are public; your email is never shown. Basis: you chose to submit it.</p>
      <p><b>Newsletter.</b> Your email, the time you agreed and where you signed up. We use it only to send updates about new projects. Basis: your consent, which you can withdraw at any time.</p>
      <p><b>Payments and downloads.</b> Your email, the amount, the payment reference and the number of downloads. Card or bank details are handled by Paystack and never reach this site. Basis: to complete your purchase or contribution and keep payment records.</p>
      <p><b>Analytics (only if you allow it).</b> Anonymous visit counts, pages viewed, projects viewed and clicked, the website that sent you here and your time zone. You choose each of these separately in the <Link to="/about#cookies">cookie preferences</Link>. Basis: your consent.</p>
      <p><b>On your device.</b> Your favourites and your cookie choices stay in your browser.</p>
      <h2>Who else handles your data</h2><p>Supabase (database and file storage, servers in Frankfurt, Germany), Cloudflare (hosting and delivery), Paystack (payments) and, if you play a video, YouTube (privacy-enhanced mode). These providers may process data outside Nigeria.</p>
      <h2>How long we keep it</h2><p>We keep personal data only as long as it is needed for the purposes above, and we delete it when you ask, unless the law requires us to keep it (for example payment records).</p>
      <h2>Your rights</h2><p>You can ask to see, correct or delete your personal data, ask us to stop using it, and withdraw consent at any time. Contact us through the About page. You can also complain to the Nigeria Data Protection Commission.</p>
      <h2>Children</h2><p>This site is not aimed at children, and we do not knowingly collect their personal data.</p>
      <h2>Changes</h2><p>If we change this policy, we will update the date above.</p>
    </section>
  );
}
