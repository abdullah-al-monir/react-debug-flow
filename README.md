# react-debug-flow

> A dev-only React hook that tells you **exactly why your component re-rendered**, in plain English.

[![npm version](https://img.shields.io/npm/v/react-debug-flow.svg)](https://www.npmjs.com/package/react-debug-flow)
[![bundle size](https://img.shields.io/bundlephobia/minzip/react-debug-flow)](https://bundlephobia.com/package/react-debug-flow)
[![license](https://img.shields.io/npm/l/react-debug-flow)](LICENSE)

---

## The problem

```
// Your component re-renders. But why? 😤
// React DevTools shows you a component tree.
// why-did-you-render spits out a raw object diff.
// Neither tells you what it MEANS.
```

## The solution

```tsx
import { useDebugFlow } from 'react-debug-flow';

function UserCard({ userId, filters, onSelect }) {
  useDebugFlow('UserCard', { userId, filters, onSelect });
  // ...
}
```

Now a floating badge appears on your component showing:

```
<UserCard> #3
───────────────────────────────────────
component   <UserCard>
renders     #3
reason      `onSelect` is a new function reference
            (define it with useCallback to prevent this)
changed     `onSelect`
```

**Zero config. Zero deps. Automatically stripped in production.**

---

## Install

```bash
npm install react-debug-flow
# or
yarn add react-debug-flow
# or
pnpm add react-debug-flow
```

---

## Usage

### Basic — `useDebugFlow` hook

Drop it into any component. Pass the component name and its props:

```tsx
import { useDebugFlow } from 'react-debug-flow';

function ProductList({ filters, page, onPageChange }) {
  const overlay = useDebugFlow('ProductList', { filters, page, onPageChange });

  return (
    <div style={{ position: 'relative' }}>
      {overlay}  {/* Renders the floating badge */}
      {/* ... your component JSX */}
    </div>
  );
}
```

### Console mode — no overlay

Prefer your browser console? Use `output: 'console'`:

```tsx
useDebugFlow('MyComponent', props, { output: 'console' });
```

### Global config — `DebugFlowProvider`

Set defaults once at your app root:

```tsx
import { DebugFlowProvider } from 'react-debug-flow';

function App() {
  return (
    <DebugFlowProvider config={{ output: 'console', maxHistory: 20 }}>
      <YourApp />
    </DebugFlowProvider>
  );
}
```

### HOC — `withDebugFlow`

For class components, or when you can't edit the source:

```tsx
import { withDebugFlow } from 'react-debug-flow';

const DebuggedList = withDebugFlow(MyList, 'MyList');
// Use <DebuggedList /> exactly like <MyList />
```

### Custom callback — `onRender`

Use the render info in your own logging system:

```tsx
useDebugFlow('Dashboard', props, {
  output: 'console',
  onRender: (info) => {
    myAnalytics.track('component_render', {
      name: info.componentName,
      count: info.renderCount,
      reason: info.reason,
    });
  },
});
```

---

## API reference

### `useDebugFlow(componentName, props?, options?)`

| Parameter | Type | Description |
|---|---|---|
| `componentName` | `string` | Name shown in overlay and console |
| `props` | `Record<string, unknown>` | The component's props to track |
| `options` | `DebugFlowOptions` | Override global config |

Returns `React.ReactElement | null` — render this inside your component for the overlay.

### `DebugFlowOptions`

| Option | Type | Default | Description |
|---|---|---|---|
| `output` | `'overlay' \| 'console' \| 'both'` | `'overlay'` | Where to show debug info |
| `maxHistory` | `number` | `10` | How many renders to keep in history |
| `highlight` | `boolean` | `true` | Flash a border on each re-render |
| `collapsed` | `boolean` | `false` | Start the overlay collapsed |
| `onRender` | `(info: RenderInfo) => void` | — | Custom callback on every render |

### `RenderInfo`

```ts
interface RenderInfo {
  componentName: string;
  renderCount: number;
  changedProps: { key: string; prev: unknown; next: unknown }[];
  reason: string;       // plain English explanation
  timestamp: number;
}
```

---

## Production safety

`react-debug-flow` is **completely stripped in production builds** via:

```ts
if (process.env.NODE_ENV === 'production') return null;
```

All modern bundlers (Vite, webpack, esbuild, Parcel) tree-shake this to zero bytes in production. You never need to remember to remove it.

---

## Comparison

| | React DevTools | why-did-you-render | **react-debug-flow** |
|---|---|---|---|
| Browser extension required | ✅ | ❌ | ❌ |
| In-app visual overlay | ❌ | ❌ | ✅ |
| Plain English reasons | ❌ | ❌ | ✅ |
| Beginner-friendly | ❌ | ❌ | ✅ |
| Function prop warnings | ❌ | partial | ✅ |
| Works in all environments | ❌ | ✅ | ✅ |

---

## Contributing

PRs welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

```bash
git clone https://github.com/YOUR_USERNAME/react-debug-flow
cd react-debug-flow
npm install
npm run dev     # watch mode
npm test        # run tests
```

---

## License

MIT © [Your Name]