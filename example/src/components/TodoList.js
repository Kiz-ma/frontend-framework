import { Component } from "../../../framework/common/component.js";
import { bench } from "../../../framework/dom/bench.js";

/**
 * TodoList Component
 * A complete todo application with add, toggle, and delete functionality
 */
export class TodoList extends Component {
  constructor() {
    super();

    // Initialize state with sample todos
    this.state = {
      todos: [
        { id: 1, text: "Walk the dog", done: false },
        { id: 2, text: "Water the plants", done: false },
        { id: 3, text: "Sand the chairs", done: true },
      ],
      inputValue: "",
      filter: "all", // 'all', 'active', 'completed'
    };
  }

  /**
   * Add a new todo
   */
  addTodo() {
    // Validate input
    if (!this.state.inputValue || this.state.inputValue.trim().length < 3) {
      alert("Todo must be at least 3 characters long");
      return;
    }

    // Create new todo object
    const newTodo = {
      id: Date.now(),
      text: this.state.inputValue.trim(),
      done: false,
    };

    // Update state (triggers automatic re-render)
    this.state.todos = [...this.state.todos, newTodo];
    this.state.inputValue = ""; // Clear input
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
   * Handle Enter key in input
   */
  handleKeyDown(event) {
    if (event.key === "Enter") {
      this.addTodo();
    }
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
    return todos; // 'all'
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
      ]),

      // Add todo section
      bench("div", { className: "add-todo-section" }, [
        bench("input", {
          type: "text",
          className: "todo-input",
          placeholder: "What needs to be done? (min 3 chars)",
          value: this.state.inputValue,
          // Note: Using onInput for better compatibility with the event delegation
          onInput: (e) => this.handleInput(e),
          // onKeyDown might not work with current event delegation - needs testing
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
                  // Checkbox
                  bench("input", {
                    type: "checkbox",
                    className: "todo-checkbox",
                    checked: todo.done,
                    // onChange might not work with current delegation - testing needed
                    onClick: () => this.toggleTodo(todo.id),
                  }),

                  // Todo text
                  bench("span", { className: "todo-text" }, [todo.text]),

                  // Delete button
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
