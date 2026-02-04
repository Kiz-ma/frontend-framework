# Dot.js Frontend Framework

> A lightweight frontend framework built from scratch for the Kood// Dot.js task

---

## Table of Contents

- [About the Project](#about-the-project)
- [The Team](#the-team)
- [What We Built](#what-we-built)
- [How to Run It](#how-to-run-it)
- [Project Files](#project-files)
- [How it Works](#how-it-works)
- [Documentation](#documentation)
- [Status](#status)
- [Performance](#performance)
- [Best Practices](#best-practices)

---

## About the Project

Dot.js is our attempt at building a custom frontend framework. The goal was to understand how libraries like React, Vue, and Angular actually work under the hood. We tried to implement the main features you would expect from a modern framework:

- **Virtual DOM**: We wrote a system to update the page without reloading everything.
- **State Management**: We used JavaScript Proxies to make the app react to data changes.
- **Components**: You can build reusable blocks of code.
- **Routing**: We made a simple router so you can change pages without refreshing.
- **HTTP Helper**: A small wrapper to make API calls easier.

---

## The Team

- Kristen Järvala - DOM Manipulation (bench, mount)
- Kenet Jets - State Management (Store, Router)
- Ruuben Kangur - QA, Testing, Documentation, Example App

---

## What We Built

### 1. Virtual DOM (bench)
We created a function called `bench` that lets you describe what the HTML should look like using JavaScript objects.

```javascript
// This creates a virtual description of the UI
bench('div', { class: 'container' }, [
    bench('h1', {}, ['Hello World']),
    bench('button', { onClick: handleClick }, ['Click Me'])
])
```

### 2. State Management (Store)
We implemented a Store class that watches for changes. When you change a variable, the UI updates automatically.

```javascript
const store = new Store({ count: 0 });
store.subscribe(() => updateUI());
store.state.count++; // This triggers the update
```

### 3. Component System
We made a base `Component` class. If you extend this, you get state management and basic lifecycle methods for free.

```javascript
class Counter extends Component {
    constructor() {
        super();
        this.state = { count: 0 };
    }
    
    render() {
        return bench('div', {}, [`Count: ${this.state.count}`]);
    }
}
```

### 4. Router
We built a client-side router that listens to hash changes (the part after the # in the URL).

```javascript
const router = new Router({
    '/': HomePage,
    '/todos': TodosPage
});
router.init(document.getElementById('app'));
```

### 5. HTTP Helper
We wrote a small utility to handle GET, POST, PUT, and DELETE requests so we don't have to write `fetch` everywhere.

```javascript
const todos = await http.get('/api/todos');
```

---

## How to Run It

### Prerequisites
- A modern web browser
- Python 3 (we use this to run a local server)

### Installation

1. **Download the project**

```bash
git clone [repo-url]
cd frontend-framework
```

2. **Start the local server**

```bash
python -m http.server 8000
```

3. **Start the backend (for the example app)**
Open a defined terminal and run:

```bash
cd example
python server.py
```

4. **Open in browser**
Go to `http://localhost:8000/example/`

---

## Project Files

This is how we organized our code:

```
frontend-framework/
├── framework/              # The code for our framework
│   ├── common/
│   │   ├── component.js    # The main Component class
│   │   ├── http.js         # HTTP helpers
│   │   ├── persistence.js  # Saving state to localStorage
│   │   └── VirtualList.js  # Component for long lists
│   ├── dom/
│   │   ├── bench.js        # Creates virtual nodes
│   │   ├── mount.js        # Puts nodes into the real DOM
│   │   └── patch.js        # Updates the DOM efficiently
│   ├── state/
│   │   └── store.js        # Handles application state
│   ├── router/
│   │   └── router.js       # Handles page navigation
│   ├── index.js            # Exports everything
│   └── README.md           # Framework specific docs
│
├── example/                # The Todo App we built to test it
│   ├── backend/            # Mock data for the app
│   │   └── todos.json
│   ├── src/
│   │   ├── components/     # App components
│   │   ├── app.js          # App cleanup
│   │   ├── routes.js       # App routes
│   │   └── store.js        # App state
│   ├── styles/
│   │   └── main.css        # CSS for the app
│   ├── index.html          # Main HTML file
│   └── server.py           # Simple backend server
│
├── test/                   # Our tests
│   ├── test.html
│   └── test.js
│
├── README.md               # This file
```

---

## How it Works

### Data Flow
We tried to follow a one-way data flow:
1. User clicks something.
2. Event handler updates the State.
3. Store notices the change (using Proxy).
4. Component re-renders.
5. `bench` creates a new Virtual DOM.
6. `patch` compares the new Virtual DOM with the old one.
7. `mount` updates only the parts of the real DOM that changed.

### Component Lifecycle
When you create a component:
1. `constructor()` sets up the initial state.
2. `render()` creates the structure.
3. `mount()` puts it on the page.
4. When state changes, we run `render()` again and update the DOM.

---

## Documentation

If you want to look at the code details, we wrote some docs for the modules:
*See framework folder for detailed code comments.*

### The Example App
We included a "Todo List" application in the `example/` folder to show that the framework actually works. It has:
- Adding, deleting, and editing todos
- Filtering (All/Active/Completed)
- Dark mode support
- A backend connection

---

## Status

Here is what we have finished so far:

| Module | Status | Notes |
|--------|--------|-------------|
| **bench()** | Complete | Seems to work well for creating nodes |
| **Store** | Complete | Reactivity is working |
| **Component** | Complete | Lifecycle is basic but functional |
| **http** | Complete | CRUD methods are done |
| **Router** | Complete | Navigation works |
| **mount()** | Complete | Rendering works |

---

## Performance

We tried to make sure the framework doesn't slow down the browser.

### Decisions We Made
1.  **Virtual DOM**: We learned that touching the real DOM is slow, so we do all our calculations in JavaScript objects first.
2.  **Event Delegation**: Instead of adding an event listener to every single button (which takes a lot of memory), we put one listener on the main `#app` container and figure out which element was clicked.
3.  **Virtual List**: For the performance test page, we made a component that only renders the rows you can see. This lets us scroll through 200,000 items without the browser crashing.

### Results
We tested the limits on the Performance Page:
- Rendering 200,000 items works (if you use the Virtual List).
- Updates happen basically instantly.
- The framework code itself is very small (~4KB).

---

## Best Practices

If you use our framework, here are some things we figured out:

### 1. Components
- Keep them small.
- Use `this.state` for things only that component cares about.
- Use `props` to pass data down from parents.

### 2. State
- Use the Global Store for things that need to be saved or shared between pages.
- Don't mutate arrays directly if you can avoid it (use `[...oldArray, newItem]` instead of `push`).

### 3. Keys
- Always give lists a unique `key` (like `id`). It helps our diffing algorithm know which items moved.

---

## Acknowledgments

- Ángel Sola Orbaiceta for the book "Build a Frontend Web Framework" which helped us a lot.
- Our instructor for the guidance on the project.
- MDN Web Docs for explaining how Proxies work.

---

## License

This is just an educational project.