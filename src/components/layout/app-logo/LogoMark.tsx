// Shared logo + app name mark rendered in the header and mobile drawer. Logo priority:
// live App Builder logo → configured public logo → supplied NextTrade artwork → letter
// fallback. The app name and visibility still follow the live preview or deploy branding.
import { useEffect, useMemo, useState } from 'react';
import {
    getPreviewAppName,
    getPreviewLogo,
    getPreviewShowAppName,
    subscribePreviewAppName,
    subscribePreviewLogo,
    subscribePreviewShowAppName,
} from '@/utils/live-branding-store';
import { isPreviewMode } from '@/utils/is-preview-mode';
import { getAppName, getLogoCandidates, getShowAppName } from '../../../utils/branding';

export const NEXTTRADE_LOGO_SOURCE =
    'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Neon%20Cyberpunk%20Trading%20Pig%20Emblem-zqXQJfUft6dnOAS85t6RmWFJxtc8Gi.png';

type TLogoMarkProps = {
    height?: number;
};

export const LogoMark = ({ height = 32 }: TLogoMarkProps) => {
    const [previewLogo, setPreviewLogo] = useState<string | null>(getPreviewLogo());
    const [previewAppName, setPreviewAppName] = useState<string | null>(getPreviewAppName());
    const [previewShowName, setPreviewShowName] = useState<boolean>(getPreviewShowAppName());
    const [candidateIndex, setCandidateIndex] = useState(0);

    useEffect(() => subscribePreviewLogo(setPreviewLogo), []);
    useEffect(() => subscribePreviewAppName(setPreviewAppName), []);
    useEffect(() => subscribePreviewShowAppName(setPreviewShowName), []);

    // Preview data URL wins, then the deploy-time public/logo.<ext> path recorded in
    // brand.config.json platform.logo_path (getLogoCandidates — nothing when the partner
    // set no logo, so no wasted 404 probes). The static preview build ships no
    // public/logo.* (the live App Builder logo arrives as a data URL), so skip the file
    // candidates there too — fall back to the badge.
    const candidates = useMemo(() => {
        const fileFallbacks = isPreviewMode() ? [] : getLogoCandidates();
        return previewLogo
            ? [previewLogo, ...fileFallbacks, NEXTTRADE_LOGO_SOURCE]
            : [...fileFallbacks, NEXTTRADE_LOGO_SOURCE];
    }, [previewLogo]);

    // Restart probing whenever the candidate list changes (e.g. a new preview logo).
    useEffect(() => setCandidateIndex(0), [candidates]);

    const appName = previewAppName || getAppName();
    const showName = isPreviewMode() ? previewShowName : getShowAppName();
    const logoSrc = candidateIndex < candidates.length ? candidates[candidateIndex] : null;
    const badgeLetter = appName.trim().charAt(0).toUpperCase() || 'A';

    return (
        <span className='app-header__logo-mark'>
            {logoSrc ? (
                <img
                    data-logo
                    src={logoSrc}
                    alt={logoSrc === NEXTTRADE_LOGO_SOURCE ? 'NextTrade neon trading emblem' : appName}
                    className={
                        logoSrc === NEXTTRADE_LOGO_SOURCE
                            ? 'app-header__logo-img app-header__logo-img--nexttrade'
                            : 'app-header__logo-img'
                    }
                    style={{ height: `${height}px` }}
                    onError={() => setCandidateIndex((index) => index + 1)}
                />
            ) : (
                <span
                    className='app-header__logo-badge'
                    style={{ height: `${height}px`, width: `${height}px` }}
                    aria-hidden='true'
                >
                    {badgeLetter}
                </span>
            )}
            {showName && <span className='app-header__logo-text'>{appName}</span>}
        </span>
    );
};
