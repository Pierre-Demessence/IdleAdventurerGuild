import { render } from 'preact';

import { App } from './ui/app.tsx';
import { startUi } from './ui/state.ts';

// Order matters: the window library's defaults first, then the app's palette and
// frame, so the app can retheme winkit rather than the other way round.
import '@pierre/winkit/styles.css';
import './ui/styles/tokens.css';
import './ui/styles/shell.css';

const root = document.querySelector('#app');
if (root) {
  render(<App />, root);
  startUi();
}
