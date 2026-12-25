import * as matchers from '@testing-library/jest-dom/matchers';
import { cleanup } from '@testing-library/react';
import { afterEach, expect, vi } from 'vitest';

expect.extend(matchers);

window.scrollTo = vi.fn();
window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
HTMLDialogElement.prototype.showModal ??= function showModal() { this.open = true; };
HTMLDialogElement.prototype.close ??= function close() { this.open = false; };

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
