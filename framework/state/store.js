export class Store {
    constructor(initialState) {
        this.state = new Proxy(initialState || {}, {
            set: (target, key, value) => {
                target[key] = value;
                // Notify listeners
                return true;
            }
        });
    }
}
