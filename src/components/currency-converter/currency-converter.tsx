import React from 'react';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/hooks/useStore';
import { getCurrencyDisplayState, setConversionRates, setDisplayCurrency } from './currency-converter-utils';
import './currency-converter.scss';

type CurrencyOption = [code: string, label: string, flag: string];
type RateMap = Record<string, number>;

const CURRENCIES: CurrencyOption[] = [
    ['USD', 'United States Dollar', '🇺🇸'], ['EUR', 'Euro', '🇪🇺'], ['GBP', 'British Pound', '🇬🇧'],
    ['KES', 'Kenyan Shilling', '🇰🇪'], ['UGX', 'Ugandan Shilling', '🇺🇬'], ['TZS', 'Tanzanian Shilling', '🇹🇿'],
    ['NGN', 'Nigerian Naira', '🇳🇬'], ['GHS', 'Ghanaian Cedi', '🇬🇭'], ['ZAR', 'South African Rand', '🇿🇦'],
    ['RWF', 'Rwandan Franc', '🇷🇼'], ['ETB', 'Ethiopian Birr', '🇪🇹'], ['BWP', 'Botswanan Pula', '🇧🇼'],
    ['ZMW', 'Zambian Kwacha', '🇿🇲'], ['MZN', 'Mozambican Metical', '🇲🇿'], ['EGP', 'Egyptian Pound', '🇪🇬'],
    ['MAD', 'Moroccan Dirham', '🇲🇦'], ['AED', 'UAE Dirham', '🇦🇪'], ['SAR', 'Saudi Riyal', '🇸🇦'],
    ['INR', 'Indian Rupee', '🇮🇳'], ['PKR', 'Pakistani Rupee', '🇵🇰'], ['CNY', 'Chinese Yuan', '🇨🇳'],
    ['JPY', 'Japanese Yen', '🇯🇵'], ['KRW', 'South Korean Won', '🇰🇷'], ['AUD', 'Australian Dollar', '🇦🇺'],
    ['CAD', 'Canadian Dollar', '🇨🇦'], ['CHF', 'Swiss Franc', '🇨🇭'], ['NZD', 'New Zealand Dollar', '🇳🇿'],
    ['SGD', 'Singapore Dollar', '🇸🇬'], ['HKD', 'Hong Kong Dollar', '🇭🇰'], ['MYR', 'Malaysian Ringgit', '🇲🇾'],
    ['THB', 'Thai Baht', '🇹🇭'], ['IDR', 'Indonesian Rupiah', '🇮🇩'], ['PHP', 'Philippine Peso', '🇵🇭'],
    ['VND', 'Vietnamese Dong', '🇻🇳'], ['TRY', 'Turkish Lira', '🇹🇷'], ['BRL', 'Brazilian Real', '🇧🇷'],
    ['MXN', 'Mexican Peso', '🇲🇽'],
];

const CurrencyConverter = observer(() => {
    const { client } = useStore();
    const baseCurrency = client?.currency || 'USD';
    const savedTarget = getCurrencyDisplayState().targetCurrency;
    const hasExplicitSelection = React.useRef(Boolean(savedTarget));
    const [targetCurrency, setTargetCurrency] = React.useState(savedTarget || baseCurrency);
    const displayCurrency = hasExplicitSelection.current ? targetCurrency : baseCurrency;
    const [ratesByBase, setRatesByBase] = React.useState<Record<string, RateMap>>(
        () => getCurrencyDisplayState().rates
    );
    const rates = React.useMemo(
        () => ratesByBase[baseCurrency] || { [baseCurrency]: 1 },
        [baseCurrency, ratesByBase]
    );
    const [isOpen, setIsOpen] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        if (displayCurrency === baseCurrency || rates[displayCurrency]) return;
        let cancelled = false;
        setIsLoading(true);
        setError('');
        fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(baseCurrency)}`)
            .then(response => {
                if (!response.ok) throw new Error('Rate request failed');
                return response.json();
            })
            .then(data => {
                if (cancelled) return;
                if (data.result !== 'success' || !data.rates) throw new Error('Rates unavailable');
                const nextRates = { ...data.rates, [baseCurrency]: 1 };
                if (!Number.isFinite(nextRates[displayCurrency]) || nextRates[displayCurrency] <= 0) {
                    throw new Error('Target currency unavailable');
                }
                setRatesByBase(current => ({ ...current, [baseCurrency]: nextRates }));
                setConversionRates(baseCurrency, nextRates);
            })
            .catch(() => {
                if (!cancelled) setError('Exchange rates are temporarily unavailable.');
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [baseCurrency, displayCurrency, rates]);

    const currencyOptions = CURRENCIES.some(([code]) => code === baseCurrency)
        ? CURRENCIES
        : ([[baseCurrency, `${baseCurrency} account currency`, '💰'], ...CURRENCIES] as CurrencyOption[]);
    const selected = currencyOptions.find(([code]) => code === displayCurrency) || currencyOptions[0];
    const rate = displayCurrency === baseCurrency ? 1 : rates[displayCurrency];
    const chooseCurrency = (code: string) => {
        hasExplicitSelection.current = true;
        setTargetCurrency(code);
        setDisplayCurrency(code);
    };

    return (
        <div className='currency-converter'>
            <button type='button' className='currency-converter__trigger' onClick={() => setIsOpen(current => !current)} aria-expanded={isOpen} aria-label='Open currency converter' title='Currency converter'>
                <span className='currency-converter__trigger-flag' aria-hidden='true'>{selected[2]}</span>
                <span className='currency-converter__trigger-label'>{displayCurrency}</span>
            </button>
            {isOpen && (
                <div className='currency-converter__panel' role='dialog' aria-label='Currency converter'>
                    <div className='currency-converter__heading'>
                        <div><strong>Currency converter</strong><small>Balances, trades, and P/L display in the selected currency</small></div>
                        <button type='button' className='currency-converter__close' onClick={() => setIsOpen(false)} aria-label='Close currency converter'>×</button>
                    </div>
                    <div className='currency-converter__selected'>
                        <span className='currency-converter__flag' aria-hidden='true'>{selected[2]}</span>
                        <span><strong>{selected[0]}</strong><small>{selected[1]}</small></span>
                    </div>
                    <label className='currency-converter__select-label' htmlFor='nexttrade-target-currency'>Display currency</label>
                    <select id='nexttrade-target-currency' value={displayCurrency} onChange={event => chooseCurrency(event.target.value)}>
                        {currencyOptions.map(([code, label, flag]) => <option value={code} key={code}>{flag} {code} — {label}</option>)}
                    </select>
                    <div className='currency-converter__quick' aria-label='Popular currencies'>
                        {currencyOptions.slice(0, 6).map(([code, , flag]) => (
                            <button
                                type='button'
                                key={code}
                                aria-pressed={code === displayCurrency}
                                className={
                                    code === displayCurrency
                                        ? 'currency-converter__quick-item currency-converter__quick-item--active'
                                        : 'currency-converter__quick-item'
                                }
                                onClick={() => chooseCurrency(code)}
                            >
                                <span className='currency-converter__flag currency-converter__flag--small'>{flag}</span>
                                {code}
                            </button>
                        ))}
                    </div>
                    <div className='currency-converter__rate'>1 {baseCurrency} = {isLoading ? '…' : typeof rate === 'number' ? `${rate.toFixed(4)} ${displayCurrency}` : 'Unavailable'}</div>
                    {error && <small className='currency-converter__error'>{error}</small>}
                    <small className='currency-converter__note'>
                        Indicative rates refresh daily. Account balances, stakes, and profit/loss convert for display only;
                        trading remains in {baseCurrency}. Rates by{' '}
                        <a href='https://www.exchangerate-api.com' target='_blank' rel='noreferrer'>ExchangeRate-API</a>.
                    </small>
                </div>
            )}
        </div>
    );
});

export default CurrencyConverter;
