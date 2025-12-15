import React, { useState } from 'react';
import { X, QrCode, CreditCard } from 'lucide-react';

export const TopUpModal = ({ currentBalance, onConfirm, onClose, t }) => {
    const [amount, setAmount] = useState('');
    const [step, setStep] = useState(1); // 1=Select, 2=QR

    const handleConfirm = () => {
        const parsedAmount = parseInt(amount);
        if (!parsedAmount || parsedAmount <= 0) {
            alert('Please enter a valid amount!');
            return;
        }
        setStep(2);
    };

    const handleFinalize = () => {
        onConfirm(parseInt(amount));
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[70] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl transform scale-100 relative">
                <div className="bg-slate-800 p-4 rounded-t-2xl border-b border-slate-700 flex justify-between items-center">
                    <h3 className="font-bold text-white flex items-center gap-2">
                        <CreditCard size={18} className="text-yellow-500" /> {t('topUpTitle')}
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><X /></button>
                </div>

                <div className="p-6">
                    {step === 1 ? (
                        <>
                            <div className="mb-4">
                                <label className="block text-xs text-slate-400 mb-2 font-bold">{t('enterAmount')}</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="0"
                                        className="w-full bg-slate-800 border border-slate-600 rounded-xl p-3 pl-4 pr-12 text-white font-bold text-lg focus:border-green-500 outline-none transition"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs">THB</span>
                                </div>
                                <div className="text-xs text-slate-500 mt-2">
                                    {t('currentBalance')}: <span className="text-yellow-400 font-mono">{currentBalance.toLocaleString()}</span> coins
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-2 mb-6">
                                {[100, 300, 500, 1000].map(v => (
                                    <button
                                        key={v}
                                        onClick={() => setAmount(v.toString())}
                                        className="bg-slate-800 border border-slate-700 hover:border-green-500 text-white text-sm font-bold p-2 rounded transition"
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={handleConfirm}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg transition"
                            >
                                {t('generateQR')}
                            </button>
                        </>
                    ) : (
                        <div className="flex flex-col items-center animate-fade-in">
                            <div className="text-slate-300 font-bold mb-4">{t('scanToPay')}</div>
                            <div className="bg-white p-4 rounded-xl mb-4">
                                <QrCode size={120} className="text-black" />
                            </div>
                            <div className="text-xl font-bold text-blue-400 mb-6">{parseInt(amount).toLocaleString()} THB</div>

                            <button
                                onClick={handleFinalize}
                                className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg transition"
                            >
                                {t('simulateSuccess')}
                            </button>
                            <button
                                onClick={() => setStep(1)}
                                className="mt-2 text-xs text-slate-500 underline hover:text-slate-400"
                            >
                                {t('back')}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
