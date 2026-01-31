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
  /**
   * Initializes the router and handles the initial loading of the application.
   * @param {HTMLElement} container - The container element to render the components in.
   */
  init(container) {
    this.outlet = container;

    // Handle initial load
    this.handleRoute(this.getHashPath());

    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      this.handleRoute(this.getHashPath());
    });

    // Listen for clicks on links
    this.enableLinkInterception();
  }

  /**
   * Helper to get the current path from the hash
   * @returns {string} The current path (e.g. "/about" from "#/about")
   */
  getHashPath() {
    const hash = window.location.hash.slice(1); // remove '#'
    return hash === '' ? '/' : hash;
  }

  /**
   * Adds event listener to all links in the document.
   * Prevents default link behavior and updates the hash.
   */
  enableLinkInterception() {
    document.addEventListener('click', (e) => {
      // Targeting closest a tag in case they click an icon inside a link
      const link = e.target.closest('a');

      // If it is a link, and it is accessing our app (starts with /), prevent default and update hash
      if (link && link.getAttribute('href').startsWith('/')) {
        e.preventDefault();
        const path = link.getAttribute('href');

        // Update the hash, which will trigger the hashchange listener
        window.location.hash = path;
      }
    });
  }

  /**
   * Handles the routing logic.
   * @param {string} path - The path to route to.
   */
  handleRoute(path) {
    // Try to find the component class for this path
    // We treat the path from the hash as the source of truth
    let ComponentClass = this.routes[path];

    // If not found, try normalizing:
    // 1. If path has trailing slash, try removing it
    // 2. If path doesn't have trailing slash, try adding it
    if (!ComponentClass) {
      if (path.endsWith('/') && path.length > 1) {
        ComponentClass = this.routes[path.slice(0, -1)];
      } else if (!path.endsWith('/')) {
        ComponentClass = this.routes[path + '/'];
      }
    }

    if (ComponentClass) {
      // Create a new instance of the component
      const component = new ComponentClass();

      component.props = { route: path };

      // Wipe the previous screen
      this.outlet.innerHTML = '';

      // Render the new component
      console.log(`Switched to ${path}. Rendering component...`);
      component.mountTo(this.outlet);
    } else {
      console.error(`404 Not Found: ${path} (checked variants too)`);
      this.outlet.innerHTML = `
        <div style="padding: 20px; text-align: center;">
          <h2>404 - Page Not Found</h2>
          <p>The path <code>${path}</code> does not exist.</p>
          <a href="#/">Go Home</a>
        </div>
      `;
    }
  }
}