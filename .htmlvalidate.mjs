/**
 * HTML validation for the built pages (npm run check:html): the HTML standard, the
 * accessibility rules, and the document rules, all as errors.
 */
const config = {
  extends: ['html-validate:standard', 'html-validate:a11y', 'html-validate:document'],
  rules: {
    // Two navs with the same name confuse screen reader users moving between landmarks.
    'unique-landmark': 'error',
    // Integrity hashes guard against a compromised third-party host. Every script and
    // stylesheet here is our own, from the same origin, so ask for them only on
    // cross-origin resources: adding a CDN later must come with a hash.
    'require-sri': ['error', { target: 'crossorigin' }],
  },
};

export default config;
