export function mount(vnode, container) {
    // Mount logic specific to the DOM

    if (typeof vnode.tag === 'function') {
        const componentInstance = new vnode.tag(vnode.props);
        const blueprint = componentInstance.render();
        return mount(blueprint, container);
    }

    if (typeof container === 'string') {
        document.querySelector(container).addEventListener('click', (event) => {
            if (event.target._click){
                event.target._click();
            }
        });
    }
    
    const targetElement = typeof container === 'string' ? document.querySelector(container) : container;

    const newElement = document.createElement(vnode.tag);


    
    for (const[key, value] of Object.entries(vnode.props)){
        if (key.startsWith('on')){
            
            const eventName = key.slice(2).toLocaleLowerCase();
            newElement[`_${eventName}`] = value;
    
        } else if (key === 'style' && typeof value === 'object') {
            
           Object.assign(newElement.style, value);
        } else if (typeof value === 'boolean') {
            
            if (value){
                newElement.setAttribute(key, '');
            }

        } else if (key === 'className') {
            
            newElement.setAttribute('class', value);
        } else {
        
            newElement.setAttribute(key, value);
        }
    }
    
    for (const child of vnode.children) {
        if (child == null){
            continue;
        }
        if(typeof child === 'string' || typeof child === 'number') {

            const addText = document.createTextNode(child);
            newElement.appendChild(addText);

        } else {
            mount(child, newElement);
        }
    }


    targetElement.appendChild(newElement);
    
}
