import Text from '@/components/shared_ui/text';
import { localize } from '@deriv-com/translations';

const FreeBots = () => (
    <section className='free-bots' aria-label={localize('Free Bots')}>
        <div className='free-bots__message'>
            <Text as='h1' color='prominent' size='m' weight='bold' className='free-bots__title'>
                {localize('Free Bots')}
            </Text>
            <Text as='p' color='less-prominent' size='s' className='free-bots__description'>
                {localize('Bots will be available here soon.')}
            </Text>
        </div>
    </section>
);

export default FreeBots;
