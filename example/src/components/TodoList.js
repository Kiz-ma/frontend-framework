import { Component } from "../../../framework/common/component.js";
import { bench } from "../../../framework/dom/bench.js";

/**
 * TodoList Component with State Persistence
 * Saves todos to localStorage automatically
 */
export class TodoList extends Component {
  constructor() {
    super();

    // Try to load saved state from localStorage
    const savedState = this.loadState();

    // Initialize state with saved data or defaults
    this.state = savedState || {
      todos: [
        { id: 1, text: "Walk the dog", done: false },
        { id: 2, text: "Water the plants", done: false },
        { id: 3, text: "Sand the chairs", done: true },
      ],
      inputValue: "",
      filter: "all",
    };

    // IMPORTANT: After setting this.state, the Component creates this._store
    // We need to subscribe to it to save state on changes
    // But we need to access it AFTER state is set

    // Get the store instance (it's private, but we can access it)
    if (this._store) {
      this._store.subscribe(() => {
        this.saveState();
      });
    }
  }

  /**
   * Load state from localStorage
   */
  loadState() {
    try {
      const saved = localStorage.getItem("todolist-state");
      if (saved) {
        console.log("Loaded state from localStorage");
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error("Failed to load state:", error);
    }
    return null;
  }

  /**
   * Save state to localStorage
   */
  saveState() {
    try {
      // Create a clean copy of state (no circular references)
      const stateToSave = {
        todos: this.state.todos,
        inputValue: this.state.inputValue,
        filter: this.state.filter,
      };
      localStorage.setItem("todolist-state", JSON.stringify(stateToSave));
      console.log("💾 State saved to localStorage");
    } catch (error) {
      console.error("Failed to save state:", error);
    }
  }

  /**
   * Clear saved state (useful for debugging)
   */
  clearSavedState() {
    try {
      localStorage.removeItem("todolist-state");
      console.log("🗑️ Saved state cleared");
    } catch (error) {
      console.error("Failed to clear state:", error);
    }
  }

  /**
   * Add a new todo
   */
  addTodo() {
    if (!this.state.inputValue || this.state.inputValue.trim().length < 3) {
      alert("Todo must be at least 3 characters long");
      return;
    }

    const newTodo = {
      id: Date.now(),
      text: this.state.inputValue.trim(),
      done: false,
    };

    this.state.todos = [...this.state.todos, newTodo];
    this.state.inputValue = "";
  }

  /**
   * Toggle todo completion status
   */
  toggleTodo(id) {
    this.state.todos = this.state.todos.map((todo) =>
      todo.id === id ? { ...todo, done: !todo.done } : todo,
    );
  }

  /**
   * Delete a todo
   */
  deleteTodo(id) {
    this.state.todos = this.state.todos.filter((todo) => todo.id !== id);
  }

  /**
   * Handle input field changes
   */
  handleInput(event) {
    this.state.inputValue = event.target.value;
  }

  /**
   * Change filter
   */
  setFilter(filter) {
    this.state.filter = filter;
  }

  /**
   * Get filtered todos based on current filter
   */
  getFilteredTodos() {
    const { todos, filter } = this.state;

    if (filter === "active") {
      return todos.filter((todo) => !todo.done);
    }
    if (filter === "completed") {
      return todos.filter((todo) => todo.done);
    }
    return todos;
  }

  /**
   * Render the component
   */
  render() {
    const filteredTodos = this.getFilteredTodos();
    const activeTodosCount = this.state.todos.filter((t) => !t.done).length;
    const completedTodosCount = this.state.todos.filter((t) => t.done).length;

    return bench("div", { className: "todo-container" }, [
      // Header
      bench("header", { className: "todo-header" }, [
        bench("h1", { className: "todo-title" }, ["📝 My Todo List"]),
        bench('div', { style: { marginBottom: '20px' } }, [
          bench('a', {
            href: '/performance',
            style: { marginRight: '10px', color: 'green', fontWeight: 'bold' }
          }, ['Test Virtual List (Fast)']),

          bench('a', {
            href: '/performance-bad',
            style: { color: 'red', fontWeight: 'bold' }
          }, ['Test Brute Force (Slow)'])
        ]),
      ]),

      // Add todo section
      bench("div", { className: "add-todo-section" }, [
        bench("input", {
          type: "text",
          className: "todo-input",
          placeholder: "What needs to be done? (min 3 chars)",
          value: this.state.inputValue,
          onInput: (e) => this.handleInput(e),
        }),
        bench(
          "button",
          {
            className: "add-button",
            onClick: () => this.addTodo(),
            disabled: this.state.inputValue.trim().length < 3,
          },
          ["Add Todo"],
        ),
      ]),

      // Filter buttons
      bench("div", { className: "filter-section" }, [
        bench(
          "button",
          {
            className:
              this.state.filter === "all" ? "filter-btn active" : "filter-btn",
            onClick: () => this.setFilter("all"),
          },
          ["All"],
        ),
        bench(
          "button",
          {
            className:
              this.state.filter === "active"
                ? "filter-btn active"
                : "filter-btn",
            onClick: () => this.setFilter("active"),
          },
          ["Active"],
        ),
        bench(
          "button",
          {
            className:
              this.state.filter === "completed"
                ? "filter-btn active"
                : "filter-btn",
            onClick: () => this.setFilter("completed"),
          },
          ["Completed"],
        ),
      ]),

      // Todo list
      filteredTodos.length === 0
        ? bench("div", { className: "empty-state" }, [
          bench("p", {}, ["🎉 No todos here!"]),
          bench("p", { className: "empty-subtitle" }, [
            this.state.filter === "all"
              ? "Add a todo above to get started"
              : `No ${this.state.filter} todos`,
          ]),
        ])
        : bench(
          "ul",
          { className: "todo-list" },
          filteredTodos.map((todo) =>
            bench(
              "li",
              {
                key: todo.id,
                className: todo.done ? "todo-item done" : "todo-item",
              },
              [
                bench("input", {
                  type: "checkbox",
                  className: "todo-checkbox",
                  checked: todo.done,
                  onClick: () => this.toggleTodo(todo.id),
                }),
                bench("span", { className: "todo-text" }, [todo.text]),
                bench(
                  "button",
                  {
                    className: "delete-button",
                    onClick: () => this.deleteTodo(todo.id),
                  },
                  ["×"],
                ),
              ],
            ),
          ),
        ),

      // Footer with stats
      bench("footer", { className: "todo-footer" }, [
        bench("div", { className: "todo-stats" }, [
          bench("span", { className: "stat" }, [
            `Total: ${this.state.todos.length}`,
          ]),
          bench("span", { className: "stat-separator" }, ["•"]),
          bench("span", { className: "stat" }, [`Active: ${activeTodosCount}`]),
          bench("span", { className: "stat-separator" }, ["•"]),
          bench("span", { className: "stat" }, [
            `Done: ${completedTodosCount}`,
          ]),
        ]),
      ]),
    ]);
  }
}
