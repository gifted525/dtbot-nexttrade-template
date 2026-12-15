import React from 'react';
import { observer } from 'mobx-react-lite';
import DraggableResizeWrapper from '@/components/draggable/draggable-resize-wrapper';
import { DBOT_TABS } from '@/constants/bot-contents';
import { useStore } from '@/hooks/useStore';
import { localize } from '@deriv-com/translations';

const AnalysisToolModal = observer(() => {
    const { dashboard } = useStore();
    const { active_tab, is_analysis_tool_modal_visible, setAnalysisToolModalVisibility } = dashboard;

    return (
        <>
            {active_tab === DBOT_TABS.BOT_BUILDER && is_analysis_tool_modal_visible && (
                <DraggableResizeWrapper
                    boundary='.main'
                    header={localize('Analysis Tool')}
                    onClose={setAnalysisToolModalVisibility}
                    modalWidth={560}
                    modalHeight={360}
                    minWidth={360}
                    minHeight={240}
                    enableResizing
                >
                    <div className='analysis-tool-modal__content'>
                        <span className='analysis-tool-dots' aria-hidden='true'>
                            <span className='analysis-tool-dots__dot analysis-tool-dots__dot--green' />
                            <span className='analysis-tool-dots__dot analysis-tool-dots__dot--yellow' />
                            <span className='analysis-tool-dots__dot analysis-tool-dots__dot--red' />
                            <span className='analysis-tool-dots__dot analysis-tool-dots__dot--blue' />
                        </span>
                        <h2>{localize('Analysis Tool')}</h2>
                        <p>{localize('Your analysis tool will appear here once its file is added.')}</p>
                    </div>
                </DraggableResizeWrapper>
            )}
        </>
    );
});

export default AnalysisToolModal;
