# Contributing to TrueDraft

Thanks for helping students develop their own application essays. You can contribute without writing code.

## Ways to help

- Try the [desktop app](https://github.com/yangsy57272/TrueDraft/releases) and report confusing steps or reproducible bugs.
- Improve English or Simplified Chinese wording, accessibility, or setup instructions.
- Report outdated supplemental prompts with the official admissions source, application cycle, prompt wording and limit.
- Propose a focused improvement before starting a large change.

Use [GitHub Issues](https://github.com/yangsy57272/TrueDraft/issues) for reports and ideas. Search existing issues first. Use fictional essays and profiles; remove API keys, sign-in links, email addresses, and personal documents from logs or screenshots.

## Code changes

1. Fork the repository and create a branch for one focused change.
2. Follow [Develop locally](README.md#develop-locally) to set up the app. Keep secrets in your local `.env`.
3. Preserve English and Simplified Chinese UI support. Keep unverified prompts explicit and attach official sources to prompt corrections. Writing tools should support the student's own work and experiences.
4. Run checks appropriate to your change:

   ```bash
   npm run typecheck
   npm run lint
   npm test
   ```

   For browser behavior, also run `npm run test:e2e` with the environment configured in [the CI workflow](.github/workflows/ci.yml). Documentation-only changes need working links and accurate instructions.

5. Open a pull request describing the problem, your change, and what you checked. Include screenshots for visible UI changes and note any checks you could not run.

Contributions to original project code and documentation are under the [MIT License](LICENSE). Keep third-party attribution and licensing intact. Be respectful, specific, and constructive when giving feedback.
