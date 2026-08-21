import { render } from 'preact';

import { App } from './ui/app.tsx';
import { startUi } from './ui/state.ts';
import './ui/styles.css';

const root = document.querySelector('#app');
if (root) {
  render(<App />, root);
  startUi();
}
