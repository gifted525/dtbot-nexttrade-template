import { fireEvent, render, screen } from '@testing-library/react';
import { getAppName, LOGO_CANDIDATES } from '../../../../utils/branding';
import { LogoMark, NEXTTRADE_LOGO_SOURCE } from '../LogoMark';

// Default to the old-BFF fallback (all extension candidates) so the probing tests
// exercise the full chain; individual tests reassign this to simulate a
// brand.config.json with platform.logo_path recorded. The mock factory closes over
// the variable, so reassignment takes effect on the next render.
let mockLogoCandidates: string[] = [];
jest.mock('../../../../utils/branding', () => {
    const actual = jest.requireActual('../../../../utils/branding');
    return {
        ...actual,
        getLogoCandidates: (): string[] => mockLogoCandidates,
    };
});

// Resolve names dynamically so these assertions match the active build branding.
describe('LogoMark', () => {
    const originalAppBuild = process.env.NEXT_PUBLIC_APP_BUILD;

    beforeEach(() => {
        mockLogoCandidates = LOGO_CANDIDATES;
    });

    afterEach(() => {
        process.env.NEXT_PUBLIC_APP_BUILD = originalAppBuild;
    });

    it('renders the resolved app name', () => {
        render(<LogoMark />);
        expect(screen.getByText(getAppName())).toBeInTheDocument();
    });

    it('renders the logo image (first candidate) by default', () => {
        render(<LogoMark />);
        expect(screen.getByRole('img')).toHaveAttribute('src', '/logo.png');
    });

    it('falls back to the letter badge after every logo candidate fails', () => {
        render(<LogoMark />);
        // Candidates: four public logo extensions followed by the supplied NextTrade artwork.
        for (let i = 0; i < 5; i++) {
            const img = screen.queryByRole('img');
            if (!img) break;
            fireEvent.error(img);
        }
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(screen.getByText(getAppName().trim().charAt(0).toUpperCase())).toBeInTheDocument();
    });

    it('uses the supplied artwork in preview mode when no live logo is set', () => {
        process.env.NEXT_PUBLIC_APP_BUILD = 'true';
        render(<LogoMark />);
        expect(screen.getByRole('img')).toHaveAttribute('src', NEXTTRADE_LOGO_SOURCE);
    });

    it('hides the name text when preview showAppName is false', () => {
        process.env.NEXT_PUBLIC_APP_BUILD = 'true';
        const {
            setPreviewShowAppName,
        } = require('@/utils/live-branding-store') as typeof import('@/utils/live-branding-store');
        const { act } = require('@testing-library/react') as typeof import('@testing-library/react');
        act(() => {
            setPreviewShowAppName(false);
        });
        render(<LogoMark />);
        expect(screen.queryByText(getAppName())).not.toBeInTheDocument();
        act(() => {
            setPreviewShowAppName(true);
        });
    });

    it('uses the supplied NextTrade artwork when brand.config.json has no logo path', () => {
        mockLogoCandidates = [];
        render(<LogoMark />);
        expect(screen.getByRole('img')).toHaveAttribute('src', NEXTTRADE_LOGO_SOURCE);
    });

    it('renders exactly the recorded logo_path when the BFF wrote one', () => {
        mockLogoCandidates = ['/logo.webp'];
        render(<LogoMark />);
        expect(screen.getByRole('img')).toHaveAttribute('src', '/logo.webp');
        // If the configured logo fails, the supplied artwork is the next fallback.
        fireEvent.error(screen.getByRole('img'));
        expect(screen.getByRole('img')).toHaveAttribute('src', NEXTTRADE_LOGO_SOURCE);
        fireEvent.error(screen.getByRole('img'));
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(screen.getByText(getAppName().trim().charAt(0).toUpperCase())).toBeInTheDocument();
    });
});
