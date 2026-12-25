import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PlaceCard from '../src/components/PlaceCard';

const hiddenGemPlace = {
  id: 'p1',
  name: 'Kakolem Beach',
  description: 'A secluded, near-empty cove.',
  type: 'HIDDEN_GEM',
  avgCostInr: 0,
  rating: null,
  destination: { name: 'Goa' },
};

const popularPlace = {
  id: 'p2',
  name: 'Baga Beach',
  description: 'Iconic, lively beach.',
  type: 'POPULAR',
  avgCostInr: 500,
  rating: 4.5,
  destination: { name: 'Goa' },
};

describe('PlaceCard', () => {
  test('labels a hidden gem place correctly and shows "Free" when cost is 0', () => {
    render(<PlaceCard place={hiddenGemPlace} index={0} />);
    expect(screen.getByText(/Hidden Gem/i)).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
  });

  test('labels a popular place and shows its formatted price and rating', () => {
    render(<PlaceCard place={popularPlace} index={0} />);
    expect(screen.getByText(/Popular/i)).toBeInTheDocument();
    expect(screen.getByText('₹500')).toBeInTheDocument();
    expect(screen.getByText('4.5')).toBeInTheDocument();
  });

  test('calls onAddToTrip with the place when the button is clicked', () => {
    const onAddToTrip = vi.fn();
    render(<PlaceCard place={popularPlace} onAddToTrip={onAddToTrip} />);
    fireEvent.click(screen.getByText(/Add to Trip/i));
    expect(onAddToTrip).toHaveBeenCalledWith(popularPlace);
  });

  test('calls onSave when the bookmark button is clicked', () => {
    const onSave = vi.fn();
    const { container } = render(<PlaceCard place={popularPlace} onSave={onSave} />);
    const bookmarkBtn = container.querySelector('button');
    fireEvent.click(bookmarkBtn);
    expect(onSave).toHaveBeenCalledWith(popularPlace);
  });
});
