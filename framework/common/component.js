// component.js - THIS CODE DOES NOT RUN YET
// This is simply to agree on the syntax.

// ---------------------------------------------------------
// AGREEMENT 1: HOW WE WRITE HTML (Person 1's headache)
// ---------------------------------------------------------
// Since we don't have JSX, we need a helper function. 
// Let's call it 'h' (standard convention for "hyperscript").
// syntax: h(tag, props, children)

import { bench } from './framework/dom';

const myElement = bench('div', { class: 'container' }, [
    bench('h1', {}, ['Hello World']),
    bench('button', { onClick: () => console.log('clicked') }, ['Click Me'])
]);


// ---------------------------------------------------------
// AGREEMENT 2: HOW COMPONENTS WORK (Person 3's headache)
// ---------------------------------------------------------
// We agree that all components extend a base 'Component' class.
// They must have a 'state' and a 'render' method.

import { Component } from './framework/component';

class Counter extends Component {
    constructor() {
        super();
        // Person 2 needs to ensure this state is "Reactive"
        this.state = { count: 0 };
    }

    increment() {
        // We agree to simple state mutation (because we will use Proxies)
        // No need for this.setState({ count: this.state.count + 1 })
        this.state.count++;
    }

    render() {
        // Returns the 'h' structure from Agreement 1
        return h('div', {}, [
            h('h2', {}, [`Count: ${this.state.count}`]),
            h('button', { onClick: () => this.increment() }, ['+1'])
        ]);
    }
}


// ---------------------------------------------------------
// AGREEMENT 3: HOW ROUTING WORKS (Person 2's headache)
// ---------------------------------------------------------
// We agree to map URL strings to Component Classes.

const routes = {
    '/': HomePage,
    '/counter': Counter,
    '/todos': TodoList
};


// ---------------------------------------------------------
// AGREEMENT 4: HOW TO START THE APP (Group Effort)
// ---------------------------------------------------------
// We agree on a simple init function.

import { init } from './framework';

init('#app', routes);