import { uiLint } from './eslint.shared.js';

export default [...uiLint, { rules: { 'no-restricted-syntax': 'off' } }];
