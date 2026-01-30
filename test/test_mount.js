import { bench } from '../framework/dom/bench.js';
import { mount } from '../framework/dom/mount.js';
import { patch } from '../framework/dom/mount.js';

/* 
 * 🧪 THE ULTRA TEST SUITE 🧪
 * Verifies:
 * 1. Components (Classes)
 * 2. VNodes (bench)
 * 3. Styles (Objects)
 * 4. Attributes (className, id)
 * 5. Boolean Attributes (disabled)
 * 6. Children (Text, Numbers, Recursion)
 * 7. Event Delegation (onClick)
 */

// A reusable "Card" Component
class UserCard {
    constructor(props) {
        this.props = props;
    }

    render() {
        const isAdmin = this.props.role === 'Admin';

        return bench('div', {
            className: 'user-card',
            style: {
                border: '1px solid #333',
                padding: '20px',
                borderRadius: '12px',
                marginBottom: '10px',
                backgroundColor: '#1e272e',
                color: '#d2dae2',
                fontFamily: 'Segoe UI, sans-serif',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }
        }, [
            // Dynamic Styles
            bench('h2', { style: { margin: '0 0 10px 0', color: isAdmin ? '#ff5e57' : '#0be881' } }, [
                this.props.name,
                isAdmin ? ' 👑' : ''
            ]),

            // Nested Elements
            bench('div', { style: { fontSize: '0.9em', color: '#808e9b' } }, [
                bench('strong', {}, ['Role: ']), this.props.role,
                bench('span', { style: { margin: '0 10px' } }, ['|']),
                bench('strong', {}, ['Level: ']), this.props.level // Testing Numbers
            ]),

            // Interactive Button (Testing Events & Booleans)
            bench('button', {
                disabled: !this.props.active,
                style: {
                    marginTop: '15px',
                    padding: '8px 16px',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: this.props.active ? 'pointer' : 'not-allowed',
                    backgroundColor: this.props.active ? '#3c40c6' : '#485460',
                    color: 'white',
                    fontWeight: 'bold',
                    width: '100%'
                },
                onClick: () => alert(`You poked ${this.props.name}!`)
            }, [
                this.props.active ? 'Poke User 👉' : 'Sleeping 💤'
            ])
        ]);
    }
}

// The Main App
const app = bench('div', { id: 'app-root', style: { maxWidth: '600px', margin: '0 auto' } }, [
    bench('h1', { style: { textAlign: 'center', color: '#3c40c6' } }, ['✨ Framework Demo ✨']),

    bench('p', { style: { textAlign: 'center', color: '#57606f' } }, [
        'Everything you see below is rendered by ',
        bench('strong', {}, ['your custom framework']),
        '.'
    ]),

    // Mounting Components
    bench(UserCard, { name: 'The Architect', role: 'Admin', level: 99, active: true }, []),
    bench(UserCard, { name: 'Junior Dev', role: 'User', level: 1, active: true }, []),
    bench(UserCard, { name: 'AFK Person', role: 'User', level: 42, active: false }, []),
]);

// MOUNT IT!
console.log("Mounting App:", app);
mount(app, '#app');

// ... existing code ...

function verifyPatchLogic() {
    console.log("🧪 STARTING PATCH VERIFICATION 🧪");

    // 1. Create a container specifically for this test
    const testRoot = document.createElement('div');
    testRoot.id = 'test-patch-root';
    document.body.appendChild(testRoot);

    // 2. Initial Render
    const oldVNode = bench('div', { 
        id: 'box', 
        style: { color: 'blue', padding: '10px' } 
    }, [
        'Text 1',
        bench('span', {}, ['Child A'])
    ]);

    mount(oldVNode, testRoot);
    const realElement = document.getElementById('box');
    
    console.log("1. Mounted:", realElement.outerHTML);

    // 3. Create Update (Change Color, Change Text, Add Child)
    const newVNode = bench('div', { 
        id: 'box', 
        style: { color: 'red', padding: '10px', border: '1px solid black' } // Changed/Added Style
    }, [
        'Text 1 UPDATED',               // Text Change
        bench('span', {}, ['Child A']), // Same
        bench('button', {}, ['New!'])   // New Element
    ]);

    // 4. PERFORM PATCH
    patch(oldVNode, newVNode);

    // 5. Verification
    const updatedElement = document.getElementById('box');
    console.log("2. Patched:", updatedElement.outerHTML);

    const isColorRed = updatedElement.style.color === 'red';
    const hasBorder = updatedElement.style.border === '1px solid black';
    const textHasChanged = updatedElement.childNodes[0].nodeValue === 'Text 1 UPDATED';
    const hasButton = updatedElement.querySelector('button') !== null;
    const sameElement = (realElement === updatedElement); // CRITICAL: Did we preserve the DOM node?

    if (isColorRed && hasBorder && textHasChanged && hasButton && sameElement) {
        console.log("%c✅ PATCH TEST PASSED", "color: green; font-weight: bold; font-size: 16px;");
        alert("Patch works! Check console for details.");
    } else {
        console.error("❌ PATCH TEST FAILED");
        console.log({ isColorRed, hasBorder, textHasChanged, hasButton, sameElement });
    }
}

// Run the verification
// You can comment this out if you just want the normal app demo
verifyPatchLogic();