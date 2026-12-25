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
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="font-display text-2xl font-bold">{i18n.t('This page could not be shown')}</h1>
        <p className="text-slate-500">{i18n.t('Reload to try again. A new version of the site may be available.')}</p>
        <button type="button" className="btn-primary mt-4" onClick={() => window.location.reload()}>{i18n.t('Reload')}</button>
      </div>
    );
  }
}
