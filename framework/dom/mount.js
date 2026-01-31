export function mount(vnode, container) {
    // Mount logic specific to the DOM

    const targetElement = typeof container === 'string' ? document.querySelector(container) : container;

    if (targetElement.isConnected && !targetElement._hasListener) {
        // List all events we want to support
        const events = ['click', 'dblclick', 'input', 'change', 'submit', 'keydown', 'keyup', 'focusin', 'focusout', 'scroll'];

        for (const eventType of events) {
            targetElement.addEventListener(eventType, (event) => {
                // Find the closest element with a click handler (Bubbling support)
                let target = event.target;
                while (target && target !== targetElement) {
                    // Loop for properties like _click, _input, _submit
                    const handlerProp = `_${eventType}`;
                    if (target[handlerProp]) {
                        target[handlerProp](event);
                        return;
                    }
                    target = target.parentNode;
                }
            }, { capture: true }
            );
        }
        targetElement._hasListener = true; // Mark it so we don't add 2 listeners
    }

    if (typeof vnode.tag === 'function') {
        const componentInstance = new vnode.tag(vnode.props);
        componentInstance._container = targetElement;
        const blueprint = componentInstance.render();
        componentInstance._vnode = blueprint;
        return mount(blueprint, container);
    }

    const newElement = document.createElement(vnode.tag);

    for (const [key, value] of Object.entries(vnode.props)) {
        if (key.startsWith('on')) {

            const eventName = key.slice(2).toLocaleLowerCase();
            newElement[`_${eventName}`] = value;

        } else if (key === 'style' && typeof value === 'object') {

            Object.assign(newElement.style, value);
        } else if (typeof value === 'boolean') {

            if (value) {
                newElement.setAttribute(key, '');
            }

        } else if (key === 'className') {

            newElement.setAttribute('class', value);
        } else {

            newElement.setAttribute(key, value);
        }
    }

    for (const child of vnode.children) {
        if (child == null) {
            continue;
        }
        if (typeof child === 'string' || typeof child === 'number') {

            const addText = document.createTextNode(child);
            newElement.appendChild(addText);

        } else {
            mount(child, newElement);
        }
    }

    targetElement.appendChild(newElement);
    vnode.element = newElement;
    return newElement;

}





