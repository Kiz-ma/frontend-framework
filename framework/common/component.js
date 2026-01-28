export class Component {
    constructor(props) {
        this.props = props;
    }

    render() {
        throw new Error('Component must implement render method');
    }
}
