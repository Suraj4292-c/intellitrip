import { Component } from 'react';
import i18n from '../lib/i18n';

/** Shows a way out when a page fails to load or crashes, instead of a blank screen. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page flex flex-col items-start gap-4">
        <h1>{i18n.t('This page could not be shown')}</h1>
        <p>{i18n.t('Reload to try again. A new version of the site may be available.')}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>{i18n.t('Reload')}</button>
      </div>
    );
  }
}
