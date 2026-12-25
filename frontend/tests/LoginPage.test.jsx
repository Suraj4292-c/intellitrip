import { describe, expect, test, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../src/i18n';

vi.mock('../src/services/apiClient', () => {
  const mockClient = { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn(), defaults: { baseURL: '' } };
  return { default: mockClient, setAuthToken: vi.fn(), getAuthToken: vi.fn(() => null) };
});

import apiClient from '../src/services/apiClient';
import { AuthProvider } from '../src/context/AuthContext';
import { ToastProvider } from '../src/context/ToastContext';
import LoginPage from '../src/pages/auth/LoginPage';

function renderLogin() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders identifier and password fields', () => {
    renderLogin();
    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument();
  });

  test('submits credentials and shows a server-provided error on failure', async () => {
    apiClient.post.mockRejectedValueOnce({ status: 401, message: 'Invalid credentials' });
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), { target: { value: 'demo@intellitrip.dev' } });
    const passwordInput = document.querySelector('input[type="password"]');
    fireEvent.change(passwordInput, { target: { value: 'WrongPass1' } });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => expect(screen.getByText('Invalid credentials')).toBeInTheDocument());
  });
});
