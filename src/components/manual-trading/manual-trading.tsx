import React, { useState } from 'react';
import { api_base } from '@/external/bot-skeleton';
import { useApiBase } from '@/hooks/useApiBase';
import { Localize, localize } from '@deriv-com/translations';
import './manual-trading.scss';

type TMarket = { symbol: string; display_name: string };
type TQuote = { id: string; ask_price: number; payout: number; spot?: number };
type TTradeReceipt = { contract_id?: number; transaction_id?: number; buy_price?: number; payout?: number };

const MAX_STAKE = 1000;
const MANUAL_MARKET_TRADING_WARNING = 'Trading involves risk. Review the stake and account before placing an order.';

const ManualTrading = () => {
    const { isAuthorized, authData } = useApiBase();
    const [markets, setMarkets] = useState<TMarket[]>([]);
    const [symbol, setSymbol] = useState('');
    const [direction, setDirection] = useState<'CALL' | 'PUT'>('CALL');
    const [stake, setStake] = useState('1');
    const [duration, setDuration] = useState('1');
    const [quote, setQuote] = useState<TQuote | null>(null);
    const [receipt, setReceipt] = useState<TTradeReceipt | null>(null);
    const [error, setError] = useState('');
    const [isLoadingMarkets, setIsLoadingMarkets] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currency = authData?.currency || '';
    const invalidateOrder = () => {
        setQuote(null);
        setReceipt(null);
        setError('');
    };

    const loadMarkets = async () => {
        if (!isAuthorized || !api_base.api) {
            setError(localize('Sign in to your Nexttrade account to load markets.'));
            return;
        }
        setIsLoadingMarkets(true);
        setError('');
        try {
            const response = await (api_base.api as any).send({
                active_symbols: 'brief',
                product_type: 'basic',
            });
            if (response?.error) throw new Error(response.error.message || localize('Markets could not be loaded.'));
            const availableMarkets = (response?.active_symbols || [])
                .filter((market: TMarket) => market?.symbol && market?.display_name)
                .map((market: TMarket) => ({ symbol: market.symbol, display_name: market.display_name }));
            if (!availableMarkets.length) throw new Error(localize('No active markets were returned.'));
            setMarkets(availableMarkets);
            setSymbol(current =>
                availableMarkets.some((market: TMarket) => market.symbol === current)
                    ? current
                    : availableMarkets[0].symbol
            );
            invalidateOrder();
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : localize('Markets could not be loaded.'));
        } finally {
            setIsLoadingMarkets(false);
        }
    };

    const requestQuote = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const amount = Number(stake);
        const minutes = Number(duration);
        if (!isAuthorized || !api_base.api) {
            setError(localize('Sign in to your Nexttrade account before requesting a quote.'));
            return;
        }
        if (!symbol || !currency) {
            setError(localize('Load an available market and confirm your account currency first.'));
            return;
        }
        if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_STAKE) {
            setError(localize('Enter a stake greater than zero and no more than {{max}} {{currency}}.', {
                max: MAX_STAKE,
                currency,
            }));
            return;
        }
        if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60) {
            setError(localize('Choose a duration from 1 to 60 minutes.'));
            return;
        }

        setIsSubmitting(true);
        setError('');
        setQuote(null);
        setReceipt(null);
        try {
            const response = await (api_base.api as any).send({
                proposal: 1,
                amount,
                basis: 'stake',
                contract_type: direction,
                currency,
                duration: minutes,
                duration_unit: 'm',
                symbol,
            });
            if (response?.error) throw new Error(response.error.message || localize('A quote could not be created.'));
            const proposal = response?.proposal;
            if (
                !proposal?.id ||
                !Number.isFinite(Number(proposal.ask_price)) ||
                !Number.isFinite(Number(proposal.payout))
            ) {
                throw new Error(localize('The quote response was incomplete. Request a new quote.'));
            }
            setQuote({
                id: proposal.id,
                ask_price: Number(proposal.ask_price),
                payout: Number(proposal.payout),
                spot: Number(proposal.spot),
            });
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : localize('A quote could not be created.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const placeOrder = async () => {
        if (!isAuthorized || !api_base.api || !quote) {
            setError(localize('Request a fresh quote before placing an order.'));
            return;
        }
        setIsSubmitting(true);
        setError('');
        try {
            const response = await (api_base.api as any).send({ buy: quote.id, price: quote.ask_price });
            if (response?.error) throw new Error(response.error.message || localize('The order could not be placed.'));
            if (!response?.buy?.contract_id) throw new Error(localize('The order response was incomplete. Check your account history.'));
            setReceipt(response.buy as TTradeReceipt);
            setQuote(null);
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : localize('The order could not be placed.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className='manual-trading' aria-labelledby='manual-trading-title'>
            <header className='manual-trading__header'>
                <div>
                    <p className='manual-trading__eyebrow'><Localize i18n_default_text='NEXTTRADE / MANUAL' /></p>
                    <h1 id='manual-trading-title'><Localize i18n_default_text='Manual Trading' /></h1>
                    <p><Localize i18n_default_text='Review a live quote, then decide whether to place each trade yourself.' /></p>
                </div>
                <div className={`manual-trading__account${isAuthorized ? ' manual-trading__account--connected' : ''}`} role='status'>
                    <span aria-hidden='true' />
                    {isAuthorized && authData?.loginid ? (
                        <span>
                            {authData.is_virtual ? localize('Demo account') : localize('Real account')} · {authData.loginid}
                        </span>
                    ) : (
                        <span><Localize i18n_default_text='Nexttrade account not connected' /></span>
                    )}
                </div>
            </header>

            {!isAuthorized ? (
                <section className='manual-trading__connect' aria-live='polite'>
                    <h2><Localize i18n_default_text='Connect your Nexttrade account' /></h2>
                    <p><Localize i18n_default_text='Sign in using the existing Nexttrade login in the app header. This panel never asks for, embeds, or places an API token in a URL.' /></p>
                </section>
            ) : (
                <div className='manual-trading__layout'>
                    <section className='manual-trading__ticket' aria-labelledby='manual-trading-ticket-title'>
                        <div className='manual-trading__section-heading'>
                            <div>
                                <p className='manual-trading__eyebrow'><Localize i18n_default_text='ORDER TICKET' /></p>
                                <h2 id='manual-trading-ticket-title'><Localize i18n_default_text='Rise / fall' /></h2>
                            </div>
                            <button
                                className='manual-trading__secondary'
                                type='button'
                                onClick={loadMarkets}
                                disabled={isLoadingMarkets || isSubmitting}
                            >
                                {isLoadingMarkets ? localize('Loading markets…') : localize('Load markets')}
                            </button>
                        </div>

                        <form onSubmit={requestQuote}>
                            <label className='manual-trading__field'>
                                <span><Localize i18n_default_text='Market' /></span>
                                <select
                                    value={symbol}
                                    onChange={event => {
                                        setSymbol(event.target.value);
                                        invalidateOrder();
                                    }}
                                    disabled={!markets.length || isSubmitting}
                                    required
                                >
                                    {!markets.length && <option value=''><Localize i18n_default_text='Load markets to choose' /></option>}
                                    {markets.map(market => <option key={market.symbol} value={market.symbol}>{market.display_name}</option>)}
                                </select>
                            </label>

                            <fieldset className='manual-trading__direction'>
                                <legend><Localize i18n_default_text='Direction' /></legend>
                                <label className={direction === 'CALL' ? 'is-selected' : ''}>
                                    <input
                                        type='radio'
                                        name='direction'
                                        value='CALL'
                                        checked={direction === 'CALL'}
                                        onChange={() => {
                                            setDirection('CALL');
                                            invalidateOrder();
                                        }}
                                    />
                                    <span><Localize i18n_default_text='Rise' /></span>
                                </label>
                                <label className={direction === 'PUT' ? 'is-selected' : ''}>
                                    <input
                                        type='radio'
                                        name='direction'
                                        value='PUT'
                                        checked={direction === 'PUT'}
                                        onChange={() => {
                                            setDirection('PUT');
                                            invalidateOrder();
                                        }}
                                    />
                                    <span><Localize i18n_default_text='Fall' /></span>
                                </label>
                            </fieldset>

                            <div className='manual-trading__row'>
                                <label className='manual-trading__field'>
                                    <span><Localize i18n_default_text='Stake' /> ({currency})</span>
                                    <input
                                        inputMode='decimal'
                                        type='number'
                                        min='0.01'
                                        max={MAX_STAKE}
                                        step='0.01'
                                        value={stake}
                                        onChange={event => {
                                            setStake(event.target.value);
                                            invalidateOrder();
                                        }}
                                        required
                                    />
                                </label>
                                <label className='manual-trading__field'>
                                    <span><Localize i18n_default_text='Duration' /></span>
                                    <select
                                        value={duration}
                                        onChange={event => {
                                            setDuration(event.target.value);
                                            invalidateOrder();
                                        }}
                                    >
                                        {[1, 2, 5, 10, 15, 30, 60].map(minutes => (
                                            <option key={minutes} value={minutes}>{minutes} min</option>
                                        ))}
                                    </select>
                                </label>
                            </div>

                            <button className='manual-trading__quote-button' type='submit' disabled={isSubmitting || !symbol}>
                                {isSubmitting && !quote ? localize('Getting quote…') : localize('Get quote')}
                            </button>
                        </form>
                    </section>

                    <aside className='manual-trading__summary' aria-labelledby='manual-trading-summary-title'>
                        <div className='manual-trading__section-heading'>
                            <div>
                                <p className='manual-trading__eyebrow'><Localize i18n_default_text='NEXTTRADE SESSION' /></p>
                                <h2 id='manual-trading-summary-title'><Localize i18n_default_text='Order review' /></h2>
                            </div>
                            <span className='manual-trading__currency'>{currency || '—'}</span>
                        </div>

                        {quote ? (
                            <div className='manual-trading__quote' aria-live='polite'>
                                <dl>
                                    <div><dt><Localize i18n_default_text='Market' /></dt><dd>{symbol}</dd></div>
                                    <div><dt><Localize i18n_default_text='Direction' /></dt><dd>{direction === 'CALL' ? localize('Rise') : localize('Fall')}</dd></div>
                                    <div><dt><Localize i18n_default_text='Stake' /></dt><dd>{quote.ask_price.toFixed(2)} {currency}</dd></div>
                                    <div><dt><Localize i18n_default_text='Potential payout' /></dt><dd>{quote.payout.toFixed(2)} {currency}</dd></div>
                                </dl>
                                <p className='manual-trading__notice'><Localize i18n_default_text='Confirm the quoted stake before purchase. The quote can change or expire.' /></p>
                                <button
                                    className='manual-trading__buy-button'
                                    type='button'
                                    onClick={placeOrder}
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? localize('Placing order…') : localize('Buy for {{amount}} {{currency}}', {
                                        amount: quote.ask_price.toFixed(2),
                                        currency,
                                    })}
                                </button>
                            </div>
                        ) : receipt ? (
                            <div className='manual-trading__receipt' role='status' aria-live='polite'>
                                <strong><Localize i18n_default_text='Order placed' /></strong>
                                <span>{localize('Contract')} #{receipt.contract_id}</span>
                                {receipt.transaction_id && <span>{localize('Transaction')} #{receipt.transaction_id}</span>}
                                <button className='manual-trading__secondary' type='button' onClick={invalidateOrder}>
                                    <Localize i18n_default_text='Prepare another trade' />
                                </button>
                            </div>
                        ) : (
                            <div className='manual-trading__empty'>
                                <span className='manual-trading__empty-mark' aria-hidden='true'>—</span>
                                <p><Localize i18n_default_text='Your quote will appear here before you can buy.' /></p>
                            </div>
                        )}

                        <p className='manual-trading__risk'><Localize i18n_default_text={MANUAL_MARKET_TRADING_WARNING} /></p>
                    </aside>
                </div>
            )}

            {error && <p className='manual-trading__error' role='alert'>{error}</p>}
        </main>
    );
};

export default ManualTrading;
