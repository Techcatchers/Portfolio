/** Conventional Commits, matching the history (feat:, fix:, chore:, docs:, test:, ci:). */
const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'body-max-line-length': [0],
  },
};

export default config;
