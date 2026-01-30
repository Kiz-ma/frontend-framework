import { TodoList } from "./components/TodoList.js";

console.log("🚀 App starting...");

// Create the TodoList component
const todoApp = new TodoList();

// Mount it to the #app div
todoApp.mountTo("#app");

console.log("!!!!App mounted successfully!!!!");
