// tests/allPerksPage.test.jsx
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';

import AllPerks from '../src/pages/AllPerks.jsx';
import { renderWithRouter } from './utils/renderWithRouter.js';
import { api } from '../src/api';

describe('AllPerks page (Directory)', () => {
  test('lists public perks and responds to name filtering', async () => {
    const seededPerk = global.__TEST_CONTEXT__.seededPerk;

    // just override the method with a plain async fn
    api.get = async () => ({
      data: [seededPerk],
    });

    renderWithRouter(
      <Routes>
        <Route path="/explore" element={<AllPerks />} />
      </Routes>,
      { initialEntries: ['/explore'] }
    );

    // should render the seeded perk now
    const perkCard = await screen.findByText(seededPerk.title);
    expect(perkCard).toBeInTheDocument();

    // name filter
    const nameFilter = screen.getByPlaceholderText('Enter perk name...');
    fireEvent.change(nameFilter, { target: { value: seededPerk.title } });

    await waitFor(() => {
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
    });

    expect(screen.getByText(/showing/i)).toHaveTextContent('Showing');
  });

  test('lists public perks and responds to merchant filtering', async () => {
    const seededPerk = global.__TEST_CONTEXT__.seededPerk;

    // same override for this test
    api.get = async () => ({
      data: [seededPerk],
    });

    renderWithRouter(
      <Routes>
        <Route path="/explore" element={<AllPerks />} />
      </Routes>,
      { initialEntries: ['/explore'] }
    );

    const perkCard = await screen.findByText(seededPerk.title);
    expect(perkCard).toBeInTheDocument();

    const merchantSelect = screen.getByLabelText(/filter by merchant/i);

    fireEvent.change(merchantSelect, {
      target: { value: seededPerk.merchant },
    });

    await waitFor(() => {
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
    });

    expect(screen.getByText(/showing/i)).toHaveTextContent('Showing');
  });
});
