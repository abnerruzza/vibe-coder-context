# .astro/types.d.ts
/// <reference types="astro/client" />

---

# src/components/Example.tsx
export default function Example() {
	return <div>Example</div>;
}
---

# src/layouts/Layout.astro
---
import { ClientRouter } from 'astro:transitions';
---
<!doctype html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta name="viewport" content="width=device-width" />
		<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
		<meta name="generator" content={Astro.generator} />
		<title>Vibe Coder</title>
	</head>
	<body>
		<ClientRouter />
		<slot />
	</body>
</html>

<style>
	html,
	body {
		margin: 0;
		width: 100%;
		height: 100%;
	}
</style>

---

# src/pages/index.astro
---
import Example from '../components/Example';
import Layout from '../layouts/Layout.astro';
---

<Layout>
	<Example />
</Layout>

---