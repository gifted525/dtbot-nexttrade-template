// @ts-nocheck — vendored bot code with known upstream type gaps; see AGENTS.md
// TODO: Complete MobX integration for popup functionality
// Some code is kept commented out pending popup integration
import React from 'react';
import classNames from 'classnames';
import { observer } from 'mobx-react-lite';
import GoogleDrive from '@/components/load-modal/google-drive';
import Dialog from '@/components/shared_ui/dialog';
import MobileFullPageModal from '@/components/shared_ui/mobile-full-page-modal';
import Text from '@/components/shared_ui/text';
import { DBOT_TABS } from '@/constants/bot-contents';
import { useStore } from '@/hooks/useStore';
import { DerivLightGoogleDriveIcon } from '@deriv/quill-icons/Illustration';
import { LabelPairedChartLineCaptionRegularIcon } from '@deriv/quill-icons/LabelPaired';
import { Localize, localize } from '@deriv-com/translations';
import { useDevice } from '@deriv-com/ui';
/* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
/* [/AI] */
import DashboardBotList from './bot-list/dashboard-bot-list';

type TCardProps = {
    has_dashboard_strategies: boolean;
    is_mobile: boolean;
};

type TCardArray = {
    id: string;
    icon?: React.ReactElement;
    image_src?: string;
    label_in_image?: boolean;
    content: React.ReactElement;
    aria_label: string;
    callback: () => void;
};

const Cards = observer(({ is_mobile, has_dashboard_strategies }: TCardProps) => {
    const { dashboard, load_modal, quick_strategy, google_drive } = useStore();
    const { toggleLoadModal, setActiveTabIndex } = load_modal;
    const { is_google_drive_configured } = google_drive;
    const { isDesktop } = useDevice();
    const { onCloseDialog, dialog_options, is_dialog_open, setActiveTab, setPreviewOnPopup } = dashboard;
    const { setFormVisibility } = quick_strategy;

    const openFileLoader = () => {
        toggleLoadModal();
        setActiveTabIndex(is_mobile ? 0 : 1);
        setActiveTab(DBOT_TABS.BOT_BUILDER);
    };

    const openGoogleDriveDialog = () => {
        const google_drive_tab_index = isDesktop ? 2 : 1;
        toggleLoadModal();
        setActiveTabIndex(google_drive_tab_index); // Google Drive tab index
        setActiveTab(DBOT_TABS.BOT_BUILDER);
    };

    const actions: TCardArray[] = [
        {
            id: 'my-computer',
            image_src:
                'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202026-12-15%20234231-8rPW821XCFNgngPJBBnOMYB6hiGSDo.png',
            label_in_image: true,
            content: is_mobile ? <Localize i18n_default_text='Local' /> : <Localize i18n_default_text='My computer' />,
            aria_label: localize('Open local file'),
            callback: () => {
                openFileLoader();
                /* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
                /* [/AI] */
            },
        },
        {
            id: 'google-drive',
            icon: <DerivLightGoogleDriveIcon height='48px' width='48px' />,
            content: <Localize i18n_default_text='Google Drive' />,
            aria_label: localize('Open Google Drive'),
            callback: () => {
                openGoogleDriveDialog();
                /* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
                /* [/AI] */
            },
        },
        {
            id: 'bot-builder',
            image_src:
                'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202026-12-15%20234325-EVQhkHew8oFKtYzcD4jnQopPLq64kZ.png',
            label_in_image: true,
            content: <Localize i18n_default_text='Bot Builder' />,
            aria_label: localize('Open Bot Builder'),
            callback: () => {
                setActiveTab(DBOT_TABS.BOT_BUILDER);
                /* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
                /* [/AI] */
            },
        },
        {
            id: 'quick-strategy',
            image_src:
                'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202026-12-15%20234348-aTRDc5JTR1KyFZSbQlIi0CU6fSamEp.png',
            label_in_image: true,
            content: <Localize i18n_default_text='Quick strategy' />,
            aria_label: localize('Open Quick strategy'),
            callback: () => {
                setActiveTab(DBOT_TABS.BOT_BUILDER);
                setFormVisibility(true);
                /* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
                /* [/AI] */
            },
        },
        {
            id: 'analysis-tool',
            image_src:
                'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202026-12-15%20234422-xc6cajFz3cHomC0mg00BWCKuR9tOJV.png',
            content: <Localize i18n_default_text='Analysis Tool' />,
            aria_label: localize('Open Analysis Tool'),
            callback: () => setActiveTab(DBOT_TABS.ANALYSIS_TOOL),
        },
        {
            id: 'manual-trading',
            icon: <LabelPairedChartLineCaptionRegularIcon height='48px' width='48px' />,
            content: <Localize i18n_default_text='Manual Trading' />,
            aria_label: localize('Open Manual Trading'),
            callback: () => setActiveTab(DBOT_TABS.MANUAL_TRADING),
        },
    ]
        // Hide the Google Drive tile when the feature isn't configured (no GD_* env vars).
        .filter(action => action.id !== 'google-drive' || is_google_drive_configured);

    return React.useMemo(
        () => (
            <div
                className={classNames('tab__dashboard__table', {
                    'tab__dashboard__table--minimized': has_dashboard_strategies && is_mobile,
                })}
            >
                <div
                    className={classNames('tab__dashboard__table__tiles', {
                        'tab__dashboard__table__tiles--minimized': has_dashboard_strategies && is_mobile,
                    })}
                    id='tab__dashboard__table__tiles'
                >
                    {actions.map(icons => {
                        const { icon, image_src, label_in_image, content, aria_label, callback, id } = icons;
                        return (
                            <div
                                key={id}
                                className={classNames('tab__dashboard__table__block', {
                                    'tab__dashboard__table__block--minimized': has_dashboard_strategies && is_mobile,
                                    'tab__dashboard__table__block--image-card': !!image_src,
                                })}
                            >
                                <button
                                    type='button'
                                    aria-label={aria_label}
                                    className={classNames('tab__dashboard__table__images', {
                                        'tab__dashboard__table__images--minimized': has_dashboard_strategies,
                                        'tab__dashboard__table__images--image-card': !!image_src,
                                    })}
                                    id={id}
                                    onClick={callback}
                                >
                                    {image_src ? (
                                        <img src={image_src} className='tab__dashboard__table__image' alt='' aria-hidden='true' />
                                    ) : (
                                        icon
                                    )}
                                </button>
                                {!label_in_image && (
                                    <Text color='prominent' size={is_mobile ? 'xxs' : 'xs'}>
                                        {content}
                                    </Text>
                                )}
                            </div>
                        );
                    })}

                    {!isDesktop ? (
                        <Dialog
                            title={dialog_options.title}
                            is_visible={is_dialog_open}
                            onCancel={onCloseDialog}
                            is_mobile_full_width
                            className='dc-dialog__wrapper--google-drive'
                            has_close_icon
                        >
                            <GoogleDrive />
                        </Dialog>
                    ) : (
                        <MobileFullPageModal
                            is_modal_open={is_dialog_open}
                            className='load-strategy__wrapper'
                            header={localize('Load strategy')}
                            onClickClose={() => {
                                setPreviewOnPopup(false);
                                onCloseDialog();
                            }}
                            height_offset='80px'
                        >
                            <div label='Google Drive' className='google-drive-label'>
                                <GoogleDrive />
                            </div>
                        </MobileFullPageModal>
                    )}
                </div>
                <DashboardBotList />
            </div>
        ),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [is_dialog_open, has_dashboard_strategies, is_google_drive_configured]
    );
});

export default Cards;
