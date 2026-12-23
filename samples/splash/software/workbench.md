---
icon: square-code
---

<splash workbench height="full">
<pill blue>v3.2 is out</pill>

# Routes that explain *themselves*

> A small, typed router for the web.

```bash
npm install waypoint
```

- Fully typed
- No dependencies
- Runs on the server
- 4 kB, gzipped

[See the markup](#how-it-is-written) [Next: launchpad](launchpad.md)

```ts
import { createRouter, route } from 'waypoint';

const router = createRouter({
  home: route('/'),
  post: route('/posts/:id', {
    // params.id is a string, and the editor knows it
    load: ({ params }) => getPost(params.id),
  }),
});

router.go('post', { id: 'hello-world' });
```
</splash>

## How it is written

The `workbench` flavor is for a library or a framework: what it is on one side, what using
it looks like on the other. It tells two kinds of code block apart:

- **a block of one line** is a command. It gets a `$` and a copy button, and stays in the
  text where you wrote it;
- **the first longer block** goes into the editor beside the text. Any after that stay in
  the text.

`side="left"` moves the editor to the left. (Waypoint is made up for this page.)

````markdown
<splash workbench height="full">
<pill blue>v3.2 is out</pill>

# Routes that explain *themselves*

> A small, typed router for the web.

```bash
npm install waypoint
```

- Fully typed
- No dependencies
- Runs on the server
- 4 kB, gzipped

[See the markup](#how-it-is-written) [Next: launchpad](launchpad.md)

```ts
import { createRouter, route } from 'waypoint';

const router = createRouter({
  home: route('/'),
  post: route('/posts/:id', {
    // params.id is a string, and the editor knows it
    load: ({ params }) => getPost(params.id),
  }),
});

router.go('post', { id: 'hello-world' });
```
</splash>
````

## Tips

- Show 8 to 14 short lines: enough to give the feel of the API. Longer code scrolls.
- Name the language after the fence (`ts`, `python`), for the colours and the label.
- On phones the editor goes under the text.
