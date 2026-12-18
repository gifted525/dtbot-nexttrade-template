import { render, screen, waitFor } from '@testing-library/react';
import { getCurrencyDisplayState, setDisplayCurrency } from './currency-converter-utils';
import CurrencyConverter from './currency-converter';

const mockUseStore = jest.fn();

jest.mock('@/hooks/useStore', () => ({
    useStore: () => mockUseStore(),
}));

describe('CurrencyConverter', () => {
    let fetchMock: jest.Mock;
    const originalFetch = global.fetch;

    beforeEach(() => {
        setDisplayCurrency('KES');
        mockUseStore.mockReturnValue({ client: { currency: 'USD' } });
        fetchMock = jest.fn().mockResolvedValue({
            ok: true,
            json: jest.fn().mockResolvedValue({
                result: 'success',
                rates: { KES: 130 },
            }),
        });
        global.fetch = fetchMock as unknown as typeof fetch;
    });

    afterEach(() => {
        setDisplayCurrency('');
        global.fetch = originalFetch;
        jest.clearAllMocks();
    });

    it('loads saved display-currency rates while the converter panel is closed', async () => {
        render(<CurrencyConverter />);

        expect(screen.getByRole('button', { name: 'Open currency converter' })).toHaveTextContent('KES');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith('https://open.er-api.com/v6/latest/USD');
            expect(getCurrencyDisplayState().rates.USD.KES).toBe(130);
        });
    });
});
