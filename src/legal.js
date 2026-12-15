const contact = `<address>
  Simon Schubert<br>
  c/o ProjectTogether gGmbH<br>
  Karl-Liebknecht-Straße 34<br>
  10178 Berlin<br>
  Germany<br>
  <a href="mailto:webmaster@meldgrove.org">webmaster@meldgrove.org</a>
</address>`;

export function imprint() {
  return `<article class="prose">
    <h1>Imprint</h1>
    <h2>Website provider and person responsible for content</h2>
    ${contact}
  </article>`;
}

export function privacy() {
  return `<article class="prose">
    <h1>Privacy</h1>
    <p>This notice covers the Meldgrove website. We use no advertising, tracking cookies or analytics scripts.</p>
    <h2>Visiting the site</h2>
    <p>Cloudflare, Inc. hosts this site. To deliver pages and protect the site from abuse, Cloudflare processes your IP address, the requested URL, the time of the request and browser information. Technical logs are kept only as long as needed for delivery, security and troubleshooting.</p>
    <p>Cloudflare may process data outside the European Economic Area, including in the United States. Its <a href="https://www.cloudflare.com/cloudflare-customer-dpa/">data processing agreement</a> describes the safeguards for transfers, including EU standard contractual clauses.</p>
    <h2>Email</h2>
    <p>We and our email providers process your address and message to answer your inquiry. We keep correspondence as long as needed to respond and meet legal obligations.</p>
    <p>Our legal basis for running the site securely and answering inquiries is legitimate interest under Article 6(1)(f) GDPR.</p>
    <h2>Your rights</h2>
    <p>You can ask for access, correction, deletion or restriction of your data and, where applicable, a portable copy. <strong>You can object to processing based on legitimate interests.</strong> You can also complain to a data protection authority, such as the <a href="https://www.datenschutz-berlin.de/buergerinnen-und-buerger/beschwerde/einreichen-einer-beschwerde/">Berlin Commissioner for Data Protection</a>.</p>
    <h2>Data controller</h2>
    ${contact}
  </article>`;
}
