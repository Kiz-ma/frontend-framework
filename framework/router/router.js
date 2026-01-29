import { mount } from '../dom/mount.js';

/**
 * The router class handles the routing logic of the application.
 * @param {Object} routes - An object containing the routes of the application. example: { '/home': Home, '/about': About }
 */
export class Router {
  constructor(routes) {
    this.routes = routes; // Stores { '/home': Home, '/about': About }

    // Initialize the outlet, the container where the content will be rendered
    this.outlet = null;
  }

  /**
   * Initializes the router and handles the initial loading of the application.
   * @param {HTMLElement} container - The container element to render the components in.
   */
  init(container) {
    this.outlet = container;

    // Handle the initial load (if user starts on /whatever)
    this.handleRoute(window.location.pathname);

    // Handle Back/Forward buttons
    window.addEventListener('popstate', () => {
      this.handleRoute(window.location.pathname);
    });

    // Listen for clicks on links
    this.enableLinkInterception();
  }

  /**
   * Adds event listener to all links in the document.
   * Prevents default link behavior and calls handleRoute instead.
   */
  enableLinkInterception() {
    document.addEventListener('click', (e) => {
      // Targeting closest a tag in case they click an icon inside a link
      const link = e.target.closest('a');

      // If it is a link, and it is accessing our app, prevent default and handle route
      if (link && link.getAttribute('href').startsWith('/')) {
        e.preventDefault();

        const path = link.getAttribute('href');

        // Update URL bar manually without reloading the page
        window.history.pushState({}, "", path);

        // Run our logic
        this.handleRoute(path);
      }
    });
  }

  /**
   * Handles the routing logic.
   * @param {string} path - The path to route to.
   */
  handleRoute(path) {
    // Find the component class for this path
    const ComponentClass = this.routes[path];

    if (ComponentClass) {
      // Create a new instance of the component
      const component = new ComponentClass();

      // Wipe the previous screen
      this.outlet.innerHTML = '';

      // Render the new component
      // TODO: Import the 'mount' function from DOM engine
      console.log(`Switched to ${path}. Rendering component...`);

      // mount(component.render(), this.outlet); <--- Eventually this
    } else {
      console.error("404 Not Found");
    }
  }
}