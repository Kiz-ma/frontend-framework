# Dot.js Frontend Framework

> A lightweight, reactive frontend framework built from scratch for Kood// Dot.js task

---

## 📖 Table of Contents

- [Overview](#overview)
- [Team](#team)
- [Features](#features)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Documentation](#documentation)
- [Current Status](#current-status)
- [What We Learned](#what-we-learned)

---

## 🎯 Overview

**Dot.js** is a custom frontend framework that demonstrates the core principles behind modern frameworks like React, Vue, and Angular, it provides:

- **Virtual DOM** for efficient rendering
- **Reactive State Management** using JavaScript Proxies
- **Component-Based Architecture** with lifecycle methods
- **Client-Side Routing** with history API
- **HTTP Utilities** for API communication

---

## 👥 Team

- Kristen Järvala - DOM Manipulation (bench, mount)
- Kenet Jets - State Management (Store, Router)
- Ruuben Kangur - QA, Testing, Documentation, Example App

---

## ✨ Features

### Core Framework Features

#### 1. **Virtual DOM (`bench`)**
```javascript
// Declarative UI description
bench('div', { class: 'container' }, [
    bench('h1', {}, ['Hello World']),
    bench('button', { onClick: handleClick }, ['Click Me'])
])
```

#### 2. **Reactive State Management (`Store`)**
```javascript
// Automatic UI updates when state changes
const store = new Store({ count: 0 });
store.subscribe(() => updateUI());
store.state.count++; // Triggers subscriber automatically
```

#### 3. **Component System**

```javascript

// Reusable components with state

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

#### 4. **Client-Side Router**

```javascript

// Navigate without page reloads

const router = new Router({
    '/': HomePage,
    '/todos': TodosPage
});
router.init(document.getElementById('app'));
```

#### 5. **HTTP Utilities**

```javascript

// Simple API communication

const todos = await http.get('/api/todos');
const newTodo = await http.post('/api/todos', { text: 'Buy milk' });
```

---

## 🚀 Quick Start

### Prerequisites

- Modern web browser with ES6 module support
- Python 3 (for local development server)

### Installation

1. **Clone or download the project**

```bash
git clone [your-repo-url]
cd frontend-framework
```

2. **Start a local server**

```bash
python -m http.server 8000
```

3. **Open in browser**

```
http://localhost:8000/example/
```

### Your First Component

```javascript

// example/src/app.js
import { Component, bench } from '../framework/index.js';

class HelloWorld extends Component {
    constructor() {
        super();
        this.state = { name: 'World' };
    }
    
    render() {
        return bench('div', {}, [
            bench('h1', {}, [`Hello, ${this.state.name}!`]),
            bench('input', {
                value: this.state.name,
                onInput: (e) => {
                    this.state.name = e.target.value;
                }
            })
        ]);
    }
}

const app = new HelloWorld();
app.mountTo('#app');
```

---

## 📁 Project Structure

```
frontend-framework/
├── framework/              # Core framework code
│   ├── common/
│   │   ├── component.js   # Base Component class
│   │   └── http.js        # HTTP utilities
│   ├── dom/
│   │   ├── bench.js       # Virtual DOM creator
│   │   └── mount.js       # DOM renderer
│   ├── state/
│   │   └── store.js       # State management
│   ├── router/
│   │   └── router.js      # Client-side routing
│   └── index.js           # Main exports
│
├── example/               # Example Todo application
│   ├── index.html        # App entry point
│   ├── src/
│   │   ├── app.js        # App initialization
│   │   └── components/
│   │       ├── TodoList.js      # Todo component
│   │       └── todo-mockup.html # Static design
│   └── styles/
│       └── main.css      # Application styles
│
├── test/                 # Test files
│   ├── test.html
│   ├── test.js
│   ├── test_mount.html
│   └── test_mount.js
│
├── docs/                 # Documentation
│   └── [API docs]
│
└── README.md            # This file
```

---

## 🏗️ Architecture

### Data Flow

```
User Action
    ↓
Event Handler (onClick, onInput, etc.)
    ↓
Update State (this.state.x = newValue)
    ↓
Store detects change (Proxy)
    ↓
Notify subscribers
    ↓
Component.reRender()
    ↓
Call render() method
    ↓
Generate Virtual DOM (bench)
    ↓
Mount to Real DOM (mount)
    ↓
UI Updates
```

### Component Lifecycle

```javascript
1. new Component()          // Constructor
2. this.state = {...}       // State initialization
3. component.mountTo()      // Mount to DOM
4. render()                 // Generate virtual DOM
5. mount()                  // Create real DOM
6. [User interacts]
7. State change detected
8. reRender()              // Clear and re-mount
9. render()                // Generate new virtual DOM
10. mount()                // Update real DOM
```

---

## 📚 Documentation

### Core Modules

- **[bench() - Virtual DOM](docs/API_BENCH.md)** - Creating virtual nodes
- **[mount() - DOM Rendering](docs/API_MOUNT.md)** - Rendering to real DOM
- **[Store - State Management](docs/API_STORE.md)** - Reactive state
- **[Component - Base Class](docs/API_COMPONENT.md)** - Component system
- **[Router - Routing](docs/API_ROUTER.md)** - Client-side navigation
- **[http - HTTP Utilities](docs/API_HTTP.md)** - API communication

### Example Application

The `example/` folder contains a fully-featured Todo application demonstrating:
- Component-based architecture
- Reactive state management
- CRUD operations
- Filtering and statistics
- Responsive design

---

## 📊 Current Status

### ✅ Completed Features

| Module | Status | Description |
|--------|--------|-------------|
| **bench()** | ✅ Complete | Virtual DOM node creation |
| **Store** | ✅ Complete | Reactive state with Proxy |
| **Component** | ✅ Complete | Base class with lifecycle |
| **http** | ✅ Complete | Full CRUD HTTP wrapper |
| **Router** | ✅ Complete | Client-side routing |
| **mount()** | 🟡 95% Complete | DOM rendering (event fix needed) |

### ⚠️ Known Issues

1. **Event Delegation** - Event handlers are attached but delegation needs refinement
   - **Impact:** Buttons don't respond to clicks yet
   - **Fix:** Change event delegation to direct `addEventListener`
   - **Status:** Minor fix, 5-minute change

---

## 🔄 Framework vs Vanilla JavaScript

### Vanilla JS (120+ lines)

```javascript
const todos = [];
const list = document.getElementById('todos');

function addTodo(text) {
    const li = document.createElement('li');
    li.textContent = text;
    list.appendChild(li);
    todos.push(text);
    updateStats();
}

function updateStats() {
    document.getElementById('count').textContent = todos.length;
}
// ... 100+ more lines of manual DOM manipulation
```

### With Our Framework (60 lines)
```javascript
class TodoList extends Component {
    constructor() {
        super();
        this.state = { todos: [] };
    }
    
    addTodo(text) {
        this.state.todos = [...this.state.todos, text];
        // UI updates automatically!
    }
    
    render() {
        return bench('div', {}, [
            bench('ul', {}, 
                this.state.todos.map(todo => bench('li', {}, [todo]))
            ),
            bench('p', {}, [`Total: ${this.state.todos.length}`])
        ]);
    }
}
```

**Result:** 50% less code, no manual DOM manipulation, automatic updates!

---

## 🚀 Future Enhancements

### Potential Improvements

1. **Diffing Algorithm** - Only update changed DOM nodes
2. **Virtual List** - Render only visible items for performance
3. **Lazy Loading** - Load components on demand
4. **Dev Tools** - Browser extension for debugging
5. **TypeScript** - Type safety and better IDE support
6. **Testing Framework** - Unit and integration tests
7. **Build System** - Minification and bundling

---

## 📖 Additional Resources

- **Reference Book:** "Build a Frontend Web Framework" by Ángel Sola Orbaiceta
- **Vanilla Version:** See `framework/vanilla-version/` for comparison
- **Tests:** See `test/` folder for framework tests

---

## 📄 License

Educational use only. Built as a learning project.

---

## 🙏 Acknowledgments

- Ángel Sola Orbaiceta for the reference book
- Our instructor for the project guidance
- MDN Web Docs for JavaScript references

---