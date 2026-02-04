import { Component } from "../../../framework/common/component.js";
import { bench } from "../../../framework/dom/bench.js";
import { VirtualList } from "../../../framework/common/VirtualList.js";
import { http } from "../../../framework/common/http.js";
import { store } from "../store.js";

/**
 * TodoList Component with Backend Integration
 * Demonstrates framework's HTTP module with full CRUD operations
 */
export class TodoList extends Component {
  constructor(props) {
    super(props);

    // Initialize state
    // Use URL params for initial filter if available
    const initialFilter = this.props.params && this.props.params.status
      ? this.props.params.status
      : "all";

    this.state = {
      todos: [],
      inputValue: "",
      filter: initialFilter,
      loading: true,
      error: null,
    };

    // Subscribe to global store for theming
    store.subscribe(() => this.reRender());

    // Load todos from backend
    this.loadTodos();
  }

  /**
   * Load todos from backend API
   */
  async loadTodos() {
    try {
      console.log("Loading todos from backend...");
      this.state.loading = true;
      this.state.error = null;

      const todos = await http.get("http://localhost:3000/api/todos");

      // Update state with loaded todos
      // We need to trigger a re-render
      this.state.todos = todos;
      this.state.loading = false;
      this.state.error = null;

      console.log("Loaded", todos.length, "todos from backend");
    } catch (error) {
      console.error("Failed to load todos:", error);
      this.state.loading = false;
      this.state.error = "Could not load todos. Is the backend running?";
    }
  }

  /**
   * Add a new todo
   */
  async addTodo() {
    const { inputValue } = this.state;
    if (!inputValue.trim()) return;

    try {
      const newTodo = {
        text: inputValue.trim(),
        done: false,
      };

      console.log("Creating todo:", this.state.inputValue);

      // Optimistic update
      const tempId = Date.now();
      const optimisticTodo = { ...newTodo, id: tempId };
      this.state.todos = [...this.state.todos, optimisticTodo];
      this.state.inputValue = ""; // Clear input immediately

      // Send to backend
      const createdTodo = await http.post("http://localhost:3000/api/todos", newTodo);

      console.log("Todo created:", createdTodo);

      // Replace optimistic todo with real one
      this.state.todos = this.state.todos.map(t =>
        t.id === tempId ? createdTodo : t
      );

    } catch (error) {
      console.error("Failed to create todo:", error);
      // Revert optimistic update (simplest way is to reload or filter out tempId)
      this.loadTodos();
      alert("Failed to save todo!");
    }
  }

  /**
   * Toggle todo completion status
   */
  async toggleTodo(id) {
    try {
      const todo = this.state.todos.find((t) => t.id === id);
      if (!todo) return;

      console.log("Toggling todo:", id);

      // Optimistic update
      todo.done = !todo.done;

      // Force update if needed (Proxy should handle it, but deep nested objects can be tricky)
      // Reassigning array helps trigger watchers if deep watching isn't perfect
      this.state.todos = [...this.state.todos];

      // Send to backend
      const updated = await http.put(`http://localhost:3000/api/todos/${id}`, todo);

      console.log("Todo toggled:", updated);

    } catch (error) {
      console.error("Failed to toggle todo:", error);
      this.loadTodos(); // Revert
    }
  }

  /**
   * Delete a todo
   */
  async deleteTodo(id) {
    try {
      console.log("Deleting todo:", id);

      // Optimistic update
      this.state.todos = this.state.todos.filter((t) => t.id !== id);

      // Send to backend
      await http.delete(`http://localhost:3000/api/todos/${id}`);

      console.log("Todo deleted:", id);

    } catch (error) {
      console.error("Failed to delete todo:", error);
      this.loadTodos(); // Revert
    }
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
    // Update URL to match filter
    window.location.hash = `#/filter/${filter}`;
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
   * Retry loading todos
   */
  retryLoad() {
    this.loadTodos();
  }

  /**
   * Render the component
   */
  render() {
    const { loading, error } = this.state;

    // Loading state
    if (loading) {
      return bench("div", { className: "todo-container" }, [
        bench("header", { className: "todo-header" }, [
          bench("h1", { className: "todo-title" }, ["My Todo List"]),
        ]),
        bench("div", { className: "loading-spinner" }, [
          bench("p", {}, ["Loading..."]),
          bench("p", {}, ["Loading todos from backend..."]),
        ]),
      ]);
    }

    // Error state
    if (error) {
      return bench("div", { className: "todo-container" }, [
        bench("header", { className: "todo-header" }, [
          bench("h1", { className: "todo-title" }, ["My Todo List"]),
        ]),

        // Error message
        bench("div", { className: "error-banner" }, [
          bench("p", {}, [`Error: ${error}`]),
          bench(
            "button",
            {
              className: "add-button",
              onClick: () => this.retryLoad(),
              style: { marginTop: "1rem" },
            },
            ["Retry"],
          ),
        ]),
      ]);
    }

    const filteredTodos = this.getFilteredTodos();
    const activeTodosCount = this.state.todos.filter((t) => !t.done).length;
    const completedTodosCount = this.state.todos.filter((t) => t.done).length;
    const totalTodosCount = this.state.todos.length;

    const isDark = store.state.theme === 'dark';
    const containerClass = `todo-container${isDark ? ' theme-dark' : ''}`;

    // Apply theme to body for background change
    if (isDark) {
      document.body.classList.add('theme-dark');
    } else {
      document.body.classList.remove('theme-dark');
    }

    return bench("div", { className: containerClass }, [
      // Header with performance test links
      bench("header", { className: "todo-header" }, [
        bench("h1", { className: "todo-title" }, ["My Todo List"]),
        // Connection status
        bench("p", { className: "status-text" }, [
          "Connected to backend API",
        ]),
        // Theme Toggle from Global Store
        bench("button", {
          style: {
            marginTop: "0.5rem",
            marginLeft: "1rem",
            padding: "2px 8px",
            fontSize: "0.8em",
            cursor: "pointer",
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.5)",
            color: "white",
            borderRadius: "4px"
          },
          onClick: () => {
            store.state.theme = store.state.theme === 'dark' ? 'light' : 'dark';
          }
        }, [`Theme: ${store.state.theme}`]),

        bench("div", { style: { marginTop: "1rem" } }, [
          bench(
            "a",
            {
              className: "test-link fast",
              href: "#/performance",
            },
            ["Test Virtual List (Fast)"],
          ),

          bench(
            "a",
            {
              className: "test-link slow",
              href: "#/performance-bad",
            },
            ["Test Brute Force (Slow)"],
          ),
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
          bench("p", {}, ["No todos here!"]),
          bench("p", { className: "empty-subtitle" }, [
            this.state.filter === "all"
              ? "Add a todo above to get started"
              : `No ${this.state.filter} todos`,
          ]),
        ])
        : bench(VirtualList, {
          items: filteredTodos,
          height: 400,
          itemHeight: 60,
          renderRow: (todo) => bench(
            "div", // Changed from 'li' to 'div' for VirtualList compatibility
            {
              key: todo.id,
              className: todo.done ? "todo-item done" : "todo-item",
              style: {
                height: '60px', // Enforce fixed height
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center'
              }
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
          )
        }),

      // Footer with stats
      bench("footer", { className: "todo-footer" }, [
        bench("div", { className: "todo-stats" }, [
          bench("strong", {}, [`${totalTodosCount} total`]),
          bench("span", { className: "stat-separator" }, ["•"]),
          bench("span", { className: "stat-active" }, [`${activeTodosCount} active`]),
          bench("span", { className: "stat-separator" }, ["•"]),
          bench("span", { className: "stat-done" }, [`${completedTodosCount} done`]),
        ]),
      ]),
    ]);
  }
}
