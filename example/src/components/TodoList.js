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
      console.log("📡 Loading todos from backend...");
      this.state.loading = true;
      this.state.error = null;

      const todos = await http.get("http://localhost:3000/api/todos");

      this.state.todos = todos;
      this.state.loading = false;
      console.log("✅ Loaded", todos.length, "todos from backend");
    } catch (error) {
      console.error("❌ Failed to load todos:", error);
      this.state.error = "Failed to load todos. Is the backend running?";
      this.state.loading = false;
    }
  }

  /**
   * Add a new todo
   */
  async addTodo() {
    if (!this.state.inputValue || this.state.inputValue.trim().length < 3) {
      alert("Todo must be at least 3 characters long");
      return;
    }

    try {
      console.log("📡 Creating todo:", this.state.inputValue);

      const newTodo = await http.post("http://localhost:3000/api/todos", {
        text: this.state.inputValue.trim(),
        done: false,
      });

      console.log("✅ Todo created:", newTodo);
      this.state.todos = [...this.state.todos, newTodo];
      this.state.inputValue = "";
    } catch (error) {
      console.error("❌ Failed to create todo:", error);
      alert("Failed to create todo");
    }
  }

  /**
   * Toggle todo completion status
   */
  async toggleTodo(id) {
    try {
      console.log("📡 Toggling todo:", id);

      const todo = this.state.todos.find((t) => t.id === id);
      if (!todo) return;

      const updated = await http.put(`http://localhost:3000/api/todos/${id}`, {
        done: !todo.done,
      });

      console.log("✅ Todo toggled:", updated);
      this.state.todos = this.state.todos.map((t) =>
        t.id === id ? updated : t,
      );
    } catch (error) {
      console.error("❌ Failed to toggle todo:", error);
      alert("Failed to update todo");
    }
  }

  /**
   * Delete a todo
   */
  async deleteTodo(id) {
    try {
      console.log("📡 Deleting todo:", id);

      await http.delete(`http://localhost:3000/api/todos/${id}`);

      console.log("✅ Todo deleted:", id);
      this.state.todos = this.state.todos.filter((t) => t.id !== id);
    } catch (error) {
      console.error("❌ Failed to delete todo:", error);
      alert("Failed to delete todo");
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
          bench("h1", { className: "todo-title" }, ["📝 My Todo List"]),
        ]),
        bench("div", { className: "empty-state" }, [
          bench("p", {}, ["⏳"]),
          bench("p", {}, ["Loading todos from backend..."]),
        ]),
      ]);
    }

    // Error state
    if (error) {
      return bench("div", { className: "todo-container" }, [
        bench("header", { className: "todo-header" }, [
          bench("h1", { className: "todo-title" }, ["📝 My Todo List"]),
        ]),
        bench("div", { className: "empty-state" }, [
          bench("p", {}, ["❌"]),
          bench("p", {}, [error]),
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
        bench("h1", { className: "todo-title" }, ["📝 My Todo List"]),
        bench(
          "p",
          {
            style: {
              color: "white",
              fontSize: "0.875rem",
              marginTop: "0.5rem",
              opacity: "0.9",
            },
          },
          ["🌐 Connected to backend API"],
        ),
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
              href: "#/performance",
              style: {
                marginRight: "10px",
                color: "#90EE90",
                fontWeight: "bold",
                textDecoration: "none",
                fontSize: "0.875rem",
              },
            },
            ["⚡ Test Virtual List (Fast)"],
          ),

          bench(
            "a",
            {
              href: "#/performance-bad",
              style: {
                color: "#FFB6C1",
                fontWeight: "bold",
                textDecoration: "none",
                fontSize: "0.875rem",
              },
            },
            ["🐌 Test Brute Force (Slow)"],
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
          bench("p", {}, ["🎉"]),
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