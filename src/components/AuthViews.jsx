import React, { useState } from 'react';
import { User, Lock, Eye, EyeOff, LogIn, UserPlus, Phone, CreditCard, Building2, ChevronDown } from 'lucide-react';

// รายชื่อธนาคารในประเทศไทย พร้อมจำนวนหลักของเลขบัญชี
const THAI_BANKS = [
    { code: 'KBANK', name: 'ธนาคารกสิกรไทย', color: '#138F2D', digits: 10 },
    { code: 'SCB', name: 'ธนาคารไทยพาณิชย์', color: '#4E2A84', digits: 10 },
    { code: 'KTB', name: 'ธนาคารกรุงไทย', color: '#1BA5E0', digits: 10 },
    { code: 'BBL', name: 'ธนาคารกรุงเทพ', color: '#1E4598', digits: 10 },
    { code: 'BAY', name: 'ธนาคารกรุงศรีอยุธยา', color: '#FEC43B', digits: 10 },
    { code: 'TMB', name: 'ธนาคารทหารไทยธนชาต (TTB)', color: '#1279BE', digits: 10 },
    { code: 'GSB', name: 'ธนาคารออมสิน', color: '#EB198E', digits: 12 },
    { code: 'BAAC', name: 'ธนาคาร ธ.ก.ส.', color: '#4B9B1D', digits: 12 },
    { code: 'CIMB', name: 'ธนาคาร CIMB ไทย', color: '#7B0D1E', digits: 10 },
    { code: 'UOB', name: 'ธนาคารยูโอบี', color: '#0033A0', digits: 10 },
    { code: 'TISCO', name: 'ธนาคารทิสโก้', color: '#12549F', digits: 10 },
    { code: 'IBANK', name: 'ธนาคารอิสลามแห่งประเทศไทย', color: '#006752', digits: 10 },
    { code: 'LH', name: 'ธนาคารแลนด์ แอนด์ เฮ้าส์', color: '#F7941D', digits: 10 },
    { code: 'KK', name: 'ธนาคารเกียรตินาคินภัทร', color: '#199A5D', digits: 10 },
    { code: 'ICBC', name: 'ธนาคารไอซีบีซี (ไทย)', color: '#C8102E', digits: 10 },
    { code: 'TCRB', name: 'ธนาคารไทยเครดิต', color: '#0066B3', digits: 12 },
    { code: 'PROMPTPAY', name: 'พร้อมเพย์ (PromptPay)', color: '#003D6B', digits: 10 },
    { code: 'TRUEWALLET', name: 'TrueMoney Wallet', color: '#FF6600', digits: 10 },
];

const HOW_DID_YOU_HEAR = [
    'ไม่ระบุ',
    'Facebook',
    'Line',
    'เพื่อนแนะนำ',
    'TikTok',
    'YouTube',
    'Twitter/X',
    'Google',
    'อื่นๆ'
];

export const LoginView = ({ onLogin, onSwitchToRegister, t }) => {
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await onLogin(phone, password);
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 mb-4">
                        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-lg">🎱</span>
                        </div>
                        <span className="text-2xl font-black text-white">SnookerArena</span>
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">เข้าสู่ระบบ</h1>
                    <p className="text-slate-400">เข้าสู่ระบบเพื่อเริ่มเล่น</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
                    {error && (
                        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">เบอร์โทรศัพท์</label>
                            <div className="relative">
                                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                    placeholder="0812345678"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">รหัสผ่าน</label>
                            <div className="relative">
                                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-12 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-600 hover:bg-green-500 disabled:bg-green-800 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <LogIn size={18} />
                                    เข้าสู่ระบบ
                                </>
                            )}
                        </button>
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-slate-400">
                            ยังไม่มีบัญชี?{' '}
                            <button
                                type="button"
                                onClick={onSwitchToRegister}
                                className="text-green-400 hover:text-green-300 font-medium"
                            >
                                สมัครสมาชิก
                            </button>
                        </p>
                    </div>

                    <div className="mt-6 pt-6 border-t border-slate-700">
                        <p className="text-xs text-slate-500 text-center mb-3">Demo Accounts:</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-slate-900 p-2 rounded">
                                <div className="text-slate-400">User:</div>
                                <div className="text-white font-mono">0812345678</div>
                                <div className="text-slate-400">Pass: user123</div>
                            </div>
                            <div className="bg-slate-900 p-2 rounded">
                                <div className="text-slate-400">Admin:</div>
                                <div className="text-white font-mono">0999999999</div>
                                <div className="text-slate-400">Pass: admin123</div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const RegisterView = ({ onRegister, onSwitchToLogin, t }) => {
    const [formData, setFormData] = useState({
        referralCode: '',
        phone: '',
        password: '',
        confirmPassword: '',
        bank: '',
        bankAccountNumber: '',
        bankAccountName: '',
        howDidYouHear: 'ไม่ระบุ'
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.phone || formData.phone.length !== 10) {
            setError('กรุณากรอกเบอร์โทรศัพท์ 10 หลัก');
            return;
        }

        if (formData.password.length < 8) {
            setError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('รหัสผ่านไม่ตรงกัน');
            return;
        }

        if (!formData.bank) {
            setError('กรุณาเลือกธนาคาร');
            return;
        }

        // Validate bank account number based on selected bank
        const selectedBank = THAI_BANKS.find(b => b.code === formData.bank);
        const requiredDigits = selectedBank?.digits || 10;

        if (!formData.bankAccountNumber || formData.bankAccountNumber.length !== requiredDigits) {
            setError(`กรุณากรอกเลขบัญชี ${selectedBank?.name || 'ธนาคาร'} ให้ครบ ${requiredDigits} หลัก`);
            return;
        }

        if (!formData.bankAccountName) {
            setError('กรุณากรอกชื่อบัญชี');
            return;
        }

        setLoading(true);

        try {
            await onRegister({
                username: formData.bankAccountName,
                email: `${formData.phone}@snooker.com`,
                phone: formData.phone,
                password: formData.password,
                referralCode: formData.referralCode,
                bank: formData.bank,
                bankAccountNumber: formData.bankAccountNumber,
                bankAccountName: formData.bankAccountName,
                howDidYouHear: formData.howDidYouHear
            });
        } catch (err) {
            setError(err.message || 'การสมัครล้มเหลว');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                {/* Header */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-2 mb-4">
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-xl">🎱</span>
                        </div>
                        <span className="text-2xl font-black text-white">SnookerArena</span>
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">สมัครสมาชิก</h1>
                    <p className="text-slate-400">สร้างบัญชีใหม่เพื่อเริ่มเล่น</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
                    {error && (
                        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Referral Code & Phone */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    รหัสแนะนำ <span className="text-slate-500">(ถ้ามี)</span>
                                </label>
                                <div className="relative">
                                    <UserPlus size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type="text"
                                        value={formData.referralCode}
                                        onChange={(e) => updateField('referralCode', e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                        placeholder="รหัสแนะนำ"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    เบอร์โทรศัพท์ <span className="text-green-400">*10 หลัก</span>
                                </label>
                                <div className="relative">
                                    <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                        placeholder="0812345678"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Password & Confirm Password */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    รหัสผ่าน <span className="text-green-400">*ขั้นต่ำ 8 หลัก</span>
                                </label>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={(e) => updateField('password', e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-12 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                        placeholder="รหัสผ่าน"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">ยืนยันรหัสผ่าน</label>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={formData.confirmPassword}
                                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-12 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                        placeholder="ยืนยันรหัสผ่าน"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                    >
                                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Bank & Account Number */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">บัญชีธนาคาร</label>
                                <div className="relative">
                                    <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 z-10" />
                                    <select
                                        value={formData.bank}
                                        onChange={(e) => {
                                            updateField('bank', e.target.value);
                                            updateField('bankAccountNumber', ''); // Clear account number when bank changes
                                        }}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-8 py-3 text-white focus:border-green-500 focus:outline-none transition appearance-none cursor-pointer"
                                        required
                                    >
                                        <option value="">เลือกธนาคาร</option>
                                        {THAI_BANKS.map(bank => (
                                            <option key={bank.code} value={bank.code}>{bank.name} ({bank.digits} หลัก)</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                                </div>
                            </div>
                            <div>
                                {(() => {
                                    const selectedBank = THAI_BANKS.find(b => b.code === formData.bank);
                                    const requiredDigits = selectedBank?.digits || 10;
                                    return (
                                        <>
                                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                                เลขบัญชีธนาคาร <span className="text-green-400">*{requiredDigits} หลัก</span>
                                            </label>
                                            <div className="relative">
                                                <CreditCard size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                                <input
                                                    type="text"
                                                    value={formData.bankAccountNumber}
                                                    onChange={(e) => updateField('bankAccountNumber', e.target.value.replace(/\D/g, '').slice(0, requiredDigits))}
                                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                                    placeholder={`กรอกเลขบัญชี ${requiredDigits} หลัก`}
                                                    maxLength={requiredDigits}
                                                    required
                                                />
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>

                        {/* Account Name & How Did You Hear */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">ชื่อบัญชี</label>
                                <div className="relative">
                                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type="text"
                                        value={formData.bankAccountName}
                                        onChange={(e) => updateField('bankAccountName', e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:border-green-500 focus:outline-none transition"
                                        placeholder="ชื่อบัญชี"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">รู้จักเราจากที่ไหน?</label>
                                <div className="relative">
                                    <select
                                        value={formData.howDidYouHear}
                                        onChange={(e) => updateField('howDidYouHear', e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white focus:border-green-500 focus:outline-none transition appearance-none cursor-pointer"
                                    >
                                        {HOW_DID_YOU_HEAR.map(option => (
                                            <option key={option} value={option}>{option}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-600 hover:bg-green-500 disabled:bg-green-800 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 mt-6"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <UserPlus size={18} />
                                    สมัครสมาชิก
                                </>
                            )}
                        </button>
                    </div>

                    {/* Contact Support */}
                    <div className="mt-4 text-center">
                        <p className="text-green-400 text-sm">พบปัญหากรุณาติดต่อ</p>
                    </div>

                    <div className="mt-4 text-center">
                        <p className="text-slate-400">
                            มีบัญชีแล้ว?{' '}
                            <button
                                type="button"
                                onClick={onSwitchToLogin}
                                className="text-green-400 hover:text-green-300 font-medium"
                            >
                                เข้าสู่ระบบ
                            </button>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};
