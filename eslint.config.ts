import antfu from '@antfu/eslint-config';

const SIM_INVARIANT = 'Breaks the AGENTS.md invariant "No DOM / timers in the sim core".';
const simGlobal = (name: string) => ({ name, message: `${SIM_INVARIANT} Timers, I/O and the DOM live in drivers, observers and the UI.` });

export default antfu({
  ignores: ['docs/**', 'coverage/**', 'dist/**', '.playwright-mcp/**'],
  markdown: false,
  typescript: true,
  stylistic: {
    indent: 2,
    quotes: 'single',
    semi: true,
  },
}, {
  // AGENTS.md invariants "No DOM / timers in the sim core" and "Determinism".
  name: 'iag/sim-core',
  files: ['src/sim/**/*.ts'],
  rules: {
    'no-restricted-globals': [
      'error',
      // Entries antfu already sets for this rule; a later config replaces the options, so they are repeated.
      { name: 'global', message: 'Use `globalThis` instead.' },
      { name: 'self', message: 'Use `globalThis` instead.' },
      ...[
        'window',
        'document',
        'localStorage',
        'sessionStorage',
        'navigator',
        'setTimeout',
        'setInterval',
        'clearTimeout',
        'clearInterval',
        'requestAnimationFrame',
        'cancelAnimationFrame',
        'performance',
        'Date',
        'crypto',
        'queueMicrotask',
        'setImmediate',
        'process',
        'fetch',
        // Closes `globalThis.Math.random()` / `globalThis.setTimeout`, which the bare-name bans miss.
        'globalThis',
      ].map(simGlobal),
    ],
    'no-restricted-properties': [
      'error',
      // Entries antfu already sets for this rule; a later config replaces the options, so they are repeated.
      { property: '__proto__', message: 'Use `Object.getPrototypeOf` or `Object.setPrototypeOf` instead.' },
      { property: '__defineGetter__', message: 'Use `Object.defineProperty` instead.' },
      { property: '__defineSetter__', message: 'Use `Object.defineProperty` instead.' },
      { property: '__lookupGetter__', message: 'Use `Object.getOwnPropertyDescriptor` instead.' },
      { property: '__lookupSetter__', message: 'Use `Object.getOwnPropertyDescriptor` instead.' },
      { object: 'Math', property: 'random', message: 'Breaks the AGENTS.md "Determinism" invariant: use the Simulation\'s seeded RNG.' },
    ],
    'no-restricted-imports': [
      'error',
      {
        paths: [
          { name: 'preact', message: `${SIM_INVARIANT} The sim never imports the UI framework.` },
          { name: '@pierre/winkit', message: `${SIM_INVARIANT} The sim never imports the UI library.` },
          { name: '@pierre/ecs/modules/tick', message: 'Wall-clock tick sources belong to drivers in src/runtime/.' },
        ],
        patterns: [
          { group: ['preact/*', '@preact/*', '@pierre/winkit/*'], message: `${SIM_INVARIANT} The sim never imports UI libraries.` },
          // `[.]` rather than `\.`: a single-quoted '\.' is just '.', which matches any character.
          { regex: '^([.]{2}/)+((ui|observers|runtime)/|main([.]tsx)?$)', message: 'The sim core never depends on the UI, observers, drivers or the entry (AGENTS.md invariants).' },
        ],
      },
    ],
  },
}, {
  // AGENTS.md invariant "The UI reads only snapshot.ts DTOs".
  name: 'iag/ui-boundary',
  files: ['src/ui/**/*.{ts,tsx}'],
  ignores: ['src/ui/state.ts'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          { name: '@pierre/ecs', message: 'The UI reads only snapshot.ts DTOs; only src/ui/state.ts touches the engine.' },
        ],
        patterns: [
          { group: ['@pierre/ecs/*'], message: 'The UI reads only snapshot.ts DTOs; only src/ui/state.ts touches the engine.' },
          { regex: '^([.]{2}/)+(sim/simulation([.]ts)?$|runtime(/|$))', message: 'Only src/ui/state.ts builds the simulation and its drivers.' },
          {
            // Value imports of sim modules other than the engine-free ones pull in @pierre/ecs transitively.
            regex: '^([.]{2}/)+sim/(?!(snapshot|chronicle|config|character/archetypes)([.]ts)?$)',
            allowTypeImports: true,
            message: 'The UI reads only snapshot.ts DTOs; import types only, or keep a display copy in src/ui/format.ts.',
          },
        ],
      },
    ],
  },
});
