import { Component, type ReactNode } from 'react';

// For decoration only: if it fails (no WebGL, download cut off), the page carries on without it.
export default class Optional extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}
