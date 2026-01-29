import { Store } from '../framework/state/store.js';

// Create a store
const myStore = new Store({ count: 0 });

// Subscribe (Listen for changes)
myStore.subscribe(() => {
    console.log("Change detected. New count is:", myStore.state.count);
});

// Trigger the change
console.log("Changing count to 1...");
myStore.state.count = 1; // Should print the console log above

console.log("Changing count to 5...");
myStore.state.count = 5; // Should print again