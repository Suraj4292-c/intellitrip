import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ItineraryDayCard from '../src/components/planner/ItineraryDayCard';

const day = {
  day: 1,
  title: 'Arrival & first impressions of Goa',
  weatherSummary: 'Clear, 29°C',
  activities: [
    { id: 'a1', name: 'Baga Beach', description: 'Lively beach', type: 'popular', estimatedCost: 0, startTime: '09:00 AM', duration: '2 hours', location: 'Baga Beach' },
    { id: 'a2', name: 'Kakolem Beach', description: 'Secluded cove', type: 'hidden_gem', estimatedCost: 0, startTime: '02:00 PM', duration: '2 hours', location: 'Kakolem Beach' },
  ],
};

describe('ItineraryDayCard', () => {
  test('renders the day title, weather summary, and every activity', () => {
    render(<ItineraryDayCard day={day} />);
    expect(screen.getByText('Arrival & first impressions of Goa')).toBeInTheDocument();
    expect(screen.getByText(/Clear, 29/)).toBeInTheDocument();
    expect(screen.getByText('Baga Beach')).toBeInTheDocument();
    expect(screen.getByText('Kakolem Beach')).toBeInTheDocument();
  });

  test('labels hidden gem vs popular activities distinctly', () => {
    render(<ItineraryDayCard day={day} />);
    expect(screen.getByText('Hidden Gem')).toBeInTheDocument();
    expect(screen.getByText('Popular')).toBeInTheDocument();
  });

  test('invokes onSelectActivity when an activity row is clicked', () => {
    const onSelectActivity = vi.fn();
    render(<ItineraryDayCard day={day} onSelectActivity={onSelectActivity} />);
    fireEvent.click(screen.getByText('Baga Beach'));
    expect(onSelectActivity).toHaveBeenCalledWith(day.activities[0]);
  });
});
