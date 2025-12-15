import React, { useState } from 'react';
import { ArrowLeft, HelpCircle, ChevronDown, Book, Coins, Gift, Zap, MessageCircle, Star, Trophy, Target, Clock, CreditCard, BarChart3 } from 'lucide-react';

export const HelpView = ({ onBack, t }) => {
    const [activeTab, setActiveTab] = useState(0);
    const [openFaq, setOpenFaq] = useState(null);

    const tabs = [
        { id: 0, label: 'เริ่มต้น', icon: Book, color: 'from-blue-500 to-cyan-500' },
        { id: 1, label: 'การแทง', icon: Target, color: 'from-yellow-500 to-orange-500' },
        { id: 2, label: 'เหรียญ', icon: Coins, color: 'from-green-500 to-emerald-500' },
        { id: 3, label: 'อื่นๆ', icon: Zap, color: 'from-purple-500 to-pink-500' },
    ];

    const faqs = [
        // Tab 0: เริ่มต้น
        [
            {
                icon: Star,
                q: 'Snooker Arena คืออะไร?',
                a: 'Snooker Arena คือแพลตฟอร์มเชียร์ผลสนุ๊กเกอร์ด้วยเหรียญเสมือน (Coin-based) ไม่มีการใช้เงินจริง! คุณสามารถ:\n\n• 🎯 เชียร์ผู้เล่นที่ชื่นชอบ\n• 💰 รับเหรียญเมื่อทายถูก\n• 🏆 แข่งขันกับผู้เล่นคนอื่น'
            },
            {
                icon: Clock,
                q: 'เริ่มต้นใช้งานอย่างไร?',
                a: '4 ขั้นตอนง่ายๆ:\n\n1️⃣ เติมเหรียญ ➜ กดปุ่ม + สีเขียว\n2️⃣ เลือกแมตช์ ➜ ดูจากหน้า Lobby\n3️⃣ เข้าห้องแมตช์ ➜ กดปุ่ม "เข้าชม"\n4️⃣ เชียร์ผู้เล่น ➜ เลือกฝั่งที่ต้องการ'
            },
            {
                icon: Trophy,
                q: 'ระบบ Rank มีอะไรบ้าง?',
                a: 'Rank จะอัพเกรดตามจำนวนการเชียร์:\n\n🥉 BRONZE — เริ่มต้น\n🥈 SILVER — 20+ ครั้ง\n🥇 GOLD — 50+ ครั้ง\n💎 PLATINUM — 100+ ครั้ง\n👑 DIAMOND — 200+ ครั้ง'
            }
        ],
        // Tab 1: การแทง
        [
            {
                icon: BarChart3,
                q: 'ราคาต่อรอง (Odds) คืออะไร?',
                a: 'ราคาแสดงในรูปแบบ เศษ/ส่วน เช่น 5/4 หรือ 10/9\n\n🔴 ฝั่งต่อ (FAV) = โอกาสชนะสูง จ่ายน้อย\n🔵 ฝั่งรอง (UND) = โอกาสชนะต่ำ จ่ายมาก\n\n📝 ตัวอย่าง:\nราคา 5/4 แทงฝั่งต่อ 100 เหรียญ\n➜ กำไร = 100 × (4÷5) = 80 เหรียญ'
            },
            {
                icon: Zap,
                q: 'Quick Bet คืออะไร?',
                a: 'แทงด่วนด้วยจำนวนเหรียญที่กำหนด:\n\n⚡ 100 เหรียญ\n⚡ 500 เหรียญ\n⚡ 1,000 เหรียญ\n⚡ All-in (ทั้งหมด)\n⚡ กำหนดเอง\n\nเลือกผู้เล่น → คลิก Quick Bet → เสร็จ!'
            },
            {
                icon: Target,
                q: 'รู้ได้อย่างไรว่าชนะหรือแพ้?',
                a: 'เมื่อแมตช์จบลง:\n\n✅ ชนะ = ได้เหรียญคืน + กำไร\n❌ แพ้ = เสียเหรียญที่แทง\n⏳ รอผล = แมตช์ยังไม่จบ\n\n📍 ดูผลที่: Profile → ประวัติการแทง'
            }
        ],
        // Tab 2: เหรียญ
        [
            {
                icon: CreditCard,
                q: 'เติมเหรียญอย่างไร?',
                a: 'ขั้นตอนการเติม:\n\n1️⃣ กดปุ่ม + สีเขียวที่ Navbar\n2️⃣ ใส่จำนวนเงิน\n3️⃣ กด "สร้าง QR Code"\n4️⃣ สแกน QR จ่ายเงิน\n\n⚠️ ระบบ Demo: กด "จำลองโอนสำเร็จ"'
            },
            {
                icon: Gift,
                q: 'แต้มรางวัล (Reward Points) คืออะไร?',
                a: 'แต้มพิเศษที่ได้รับเมื่อชนะ!\n\n💎 รับ 10% ของกำไร เป็นแต้มรางวัล\n🎁 แลกของรางวัลได้ในอนาคต\n📊 ดูแต้มที่มุมขวาบน\n\n➜ ชนะ 1,000 เหรียญ = ได้ 100 RP'
            },
        ],
        // Tab 3: อื่นๆ
        [
            {
                icon: MessageCircle,
                q: 'การแจ้งเตือนมีอะไรบ้าง?',
                a: 'ระบบจะแจ้งเตือนเมื่อ:\n\n🏆 ชนะการแทง\n💔 แพ้การแทง\n▶️ แมตช์กำลังจะเริ่ม\n💵 เติมเงินสำเร็จ\n\n🔔 ดูที่: ปุ่มกระดิ่งใน Navbar'
            },
            {
                icon: Star,
                q: 'เปลี่ยนภาษาได้หรือไม่?',
                a: 'รองรับ 5 ภาษา!\n\n🇹🇭 ไทย\n🇬🇧 English\n🇨🇳 中文\n🇮🇩 Indonesia\n🇲🇲 မြန်မာ\n\n🌐 เปลี่ยนที่: ธงชาติใน Navbar'
            },
            {
                icon: BarChart3,
                q: 'ดูสถิติส่วนตัวได้ที่ไหน?',
                a: 'กดปุ่ม Profile (👤) จะเห็น:\n\n📊 อัตราชนะ (Win Rate)\n🎯 จำนวนการแทงทั้งหมด\n✅ ชนะ / ❌ แพ้\n💰 เงินเดิมพันทั้งหมด\n🏆 เงินที่ได้รับ\n📈 กำไรสุทธิ\n📜 ประวัติการแทง'
            }
        ]
    ];

    const toggleFaq = (index) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    return (
        <div className="animate-fade-in max-w-4xl mx-auto">
            {/* Hero Header */}
            <div className="relative rounded-2xl overflow-hidden mb-8">
                <div className="absolute inset-0 bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600"></div>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent"></div>

                {/* Decorative circles */}
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
                <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>

                <div className="relative p-8">
                    <button
                        onClick={onBack}
                        className="text-white/80 hover:text-white flex items-center gap-2 text-sm font-bold transition mb-6 group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        {t('back')}
                    </button>

                    <div className="flex items-center gap-5">
                        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-2xl">
                            <HelpCircle size={40} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-white mb-2 drop-shadow-lg">
                                ศูนย์ช่วยเหลือ
                            </h1>
                            <p className="text-white/80 text-lg">
                                คำถามที่พบบ่อยและคู่มือการใช้งาน Snooker Arena
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => {
                            setActiveTab(tab.id);
                            setOpenFaq(null);
                        }}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold whitespace-nowrap transition-all ${activeTab === tab.id
                            ? `bg-gradient-to-r ${tab.color} text-white shadow-lg scale-105`
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* FAQ List */}
            <div className="space-y-3">
                {faqs[activeTab].map((item, index) => {
                    const isOpen = openFaq === index;
                    return (
                        <div
                            key={index}
                            className={`bg-slate-800 border rounded-xl overflow-hidden transition-all ${isOpen ? 'border-green-500/50 shadow-lg shadow-green-900/20' : 'border-slate-700'
                                }`}
                        >
                            <button
                                onClick={() => toggleFaq(index)}
                                className="w-full p-5 flex items-center gap-4 hover:bg-slate-700/30 transition text-left"
                            >
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tabs[activeTab].color} flex items-center justify-center flex-shrink-0`}>
                                    <item.icon size={22} className="text-white" />
                                </div>
                                <span className="font-bold text-white text-lg flex-1">{item.q}</span>
                                <ChevronDown
                                    size={22}
                                    className={`text-slate-400 flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-green-400' : ''}`}
                                />
                            </button>

                            {isOpen && (
                                <div className="px-5 pb-5 ml-16 animate-fade-in">
                                    <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50">
                                        <div className="text-slate-300 whitespace-pre-line leading-relaxed">
                                            {item.a}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Quick Tips */}
            <div className="mt-8 bg-gradient-to-r from-slate-800 to-slate-800/50 border border-slate-700 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                    <Zap size={24} className="text-yellow-400" />
                    เคล็ดลับเพิ่มโอกาสชนะ
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        { icon: '🎯', tip: 'ศึกษาฟอร์มผู้เล่นก่อนแทง' },
                        { icon: '💰', tip: 'อย่าแทง All-in ถ้าไม่มั่นใจ' },
                        { icon: '📊', tip: 'ดูราคาต่อรองเปรียบเทียบ' },
                        { icon: '🎲', tip: 'กระจายความเสี่ยงหลายแมตช์' },
                    ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 bg-slate-900/50 rounded-xl px-4 py-3 border border-slate-700/50">
                            <span className="text-2xl">{item.icon}</span>
                            <span className="text-slate-300 font-medium">{item.tip}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Contact Section */}
            <div className="mt-6 bg-gradient-to-br from-green-900/30 via-green-900/20 to-transparent border border-green-500/30 rounded-2xl p-8 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-900/50">
                        <MessageCircle size={28} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-black text-white mb-2">ยังมีคำถามอยู่?</h3>
                    <p className="text-slate-400 mb-6">ทีมสนับสนุนของเราพร้อมช่วยเหลือคุณตลอด 24/7</p>
                    <button className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-xl font-bold transition shadow-xl shadow-green-900/40 flex items-center gap-2 mx-auto">
                        <MessageCircle size={20} />
                        ติดต่อฝ่ายสนับสนุน
                    </button>
                </div>
            </div>
        </div>
    );
};
