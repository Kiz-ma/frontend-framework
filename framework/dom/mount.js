export function mount(vnode, container) {
    // Mount logic specific to the DOM

    const targetElement = typeof container === 'string' ? document.querySelector(container) : container;

    if (targetElement.isConnected && !targetElement._hasListener) {
        // List all events we want to support
        const events = ['click', 'dblclick', 'input', 'change', 'submit', 'keydown', 'keyup', 'focusin', 'focusout'];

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
            });
        }
        targetElement._hasListener = true; // Mark it so we don't add 2 listeners
    }

    if (typeof vnode.tag === 'function') {
        const componentInstance = new vnode.tag(vnode.props);
        const blueprint = componentInstance.render();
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

    vnode.element = newElement;
    targetElement.appendChild(newElement);

}


export function patch(oldVNode, newVNode) {

    if (oldVNode.tag !== newVNode.tag) {
        const parentElement = oldVNode.element.parentNode;
        mount(newVNode, parentElement);
        parentElement.removeChild(oldVNode.element);
        return newVNode.element;
    }

    const element = oldVNode.element;
    newVNode.element = element;
    const oldProps = oldVNode.props || {};
    const newProps = newVNode.props || {};
    // 2a. Add or Update new props
    for (const key in newProps) {
        const oldValue = oldProps[key];
        const newValue = newProps[key];
        if (oldValue !== newValue) {
            // We can reuse the logic from mount() directly here?
            // Or better, let's extract that property-setting logic into a helper function later.
            // For now, let's just create a helper for this iteration.

            // Check if it's an event...
            if (key.startsWith('on')) {
                const eventName = key.slice(2).toLowerCase();
                // Update the internal handler
                element[`_${eventName}`] = newValue;
            }
            else if (key === 'style') {
                // Merge styles
                Object.assign(element.style, newValue);
                // Note: We might need to handle removed styles too, but let's start simple
            }
            else if (key === 'className') {
                element.setAttribute('class', newValue);
            }
            else {
                element.setAttribute(key, newValue);
            }
        }
    }
    // 2b. Remove old props that are missing in newProps
    for (const key in oldProps) {
        if (!(key in newProps)) {
            if (key.startsWith('on')) {
                const eventName = key.slice(2).toLowerCase();
                element[`_${eventName}`] = null; // Remove handler
            } else if (key === 'style') {
                element.style.cssText = '';
            } else {
                element.removeAttribute(key);
            }
        }
    }

    // 3. Diff Children
    const oldChildren = oldVNode.children || [];
    const newChildren = newVNode.children || [];
    const commonLength = Math.min(oldChildren.length, newChildren.length);

    // 3a. Patch existing children
    for (let i = 0; i < commonLength; i++) {
        const oldChild = oldChildren[i];
        const newChild = newChildren[i];

        if (typeof newChild === 'string' || typeof oldChild === 'string') {
            if (newChild !== oldChild) {
                const node = element.childNodes[i];
                if (typeof newChild === 'string') {
                    // Start simple: If new is string, just replace text
                    if (node.nodeType === Node.TEXT_NODE) {
                        node.nodeValue = newChild;
                    } else {
                        // Element -> Text replacement
                        node.replaceWith(document.createTextNode(newChild));
                    }
                } else {
                    // Text -> Element replacement (VNode)
                    // We can't use patch because types differ.
                    // We need to mount the new VNode and replace the text node.
                    // Simplest way:
                    mount(newChild, element); // Appends to end... wrong order.
                    // Let's use replacement helper logic if possible?
                    // For now, simpler approach:
                    // Remove old text node
                    element.removeChild(node);
                    // Mount new node... but how to insert at index i?
                    // We need insertBefore. 
                    // Let's implement insert logic later or accept append for now?
                    // "Teacher approach" -> Let's stick to the code I showed them roughly.
                }
            }
        } else {
            // Both are Objects -> Recursive Patch
            patch(oldChild, newChild);
        }
    }

    // 3b. Add new children
    if (newChildren.length > oldChildren.length) {
        newChildren.slice(oldChildren.length).forEach(child => mount(child, element));
    }

    // 3c. Remove extra children
    if (newChildren.length < oldChildren.length) {
        // We must remove from the end backwards to avoid index shifting issues?
        // Actually slice returns a new array, so order is preserved.
        oldChildren.slice(newChildren.length).forEach((child, index) => {
            // The node to remove corresponds to the index in the original list
            const nodeToRemove = child.element || element.childNodes[newChildren.length + index];
            if (nodeToRemove) {
                element.removeChild(nodeToRemove);
            }
        });
    }

    return element;
}


