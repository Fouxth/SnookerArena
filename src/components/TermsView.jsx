import React, { useState } from 'react';
import { ArrowLeft, Shield, FileText, Heart, AlertTriangle } from 'lucide-react';

export const TermsView = ({ onBack, t }) => {
    const [activeTab, setActiveTab] = useState('terms');

    const tabs = [
        { id: 'terms', label: 'ข้อกำหนดการใช้งาน', icon: FileText },
        { id: 'privacy', label: 'นโยบายความเป็นส่วนตัว', icon: Shield },
        { id: 'responsible', label: 'การเล่นอย่างรับผิดชอบ', icon: Heart },
    ];

    return (
        <div className="animate-fade-in max-w-4xl mx-auto">
            <button
                onClick={onBack}
                className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-bold transition mb-6"
            >
                <ArrowLeft size={16} /> กลับหน้าหลัก
            </button>

            {/* Tab Navigation */}
            <div className="flex flex-wrap gap-2 mb-6">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition ${activeTab === tab.id
                                ? 'bg-green-600 text-white'
                                : 'bg-slate-800 text-slate-400 hover:text-white'
                            }`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 md:p-8">
                {activeTab === 'terms' && <TermsOfService />}
                {activeTab === 'privacy' && <PrivacyPolicy />}
                {activeTab === 'responsible' && <ResponsibleGaming />}
            </div>
        </div>
    );
};

const TermsOfService = () => (
    <div className="prose prose-invert max-w-none">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <FileText className="text-green-500" /> ข้อกำหนดการใช้งาน
        </h1>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">1. การยอมรับข้อกำหนด</h2>
            <p className="text-slate-300">
                การใช้งาน SnookerArena ถือว่าคุณยอมรับข้อกำหนดและเงื่อนไขทั้งหมดที่ระบุในเอกสารนี้
                หากคุณไม่ยอมรับข้อกำหนดเหล่านี้ กรุณาหยุดใช้งานแพลตฟอร์มทันที
            </p>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">2. คุณสมบัติผู้ใช้งาน</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li>ผู้ใช้ต้องมีอายุ 18 ปีบริบูรณ์ขึ้นไป</li>
                <li>ต้องให้ข้อมูลที่ถูกต้องและเป็นจริงในการลงทะเบียน</li>
                <li>หนึ่งบุคคลสามารถมีได้เพียง 1 บัญชีเท่านั้น</li>
                <li>ห้ามใช้บัญชีของผู้อื่นในการเข้าระบบ</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">3. ระบบเหรียญ (Coins)</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li>เหรียญสามารถซื้อได้ผ่านช่องทางที่กำหนด</li>
                <li>เหรียญใช้สำหรับทายผลการแข่งขันเท่านั้น</li>
                <li>เหรียญที่ใช้ไปแล้วไม่สามารถขอคืนได้</li>
                <li>การถอนเหรียญต้องผ่านการตรวจสอบจากทีมงาน</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">4. การห้ามกระทำ</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li>ห้ามใช้โปรแกรมหรือบอทในการเล่น</li>
                <li>ห้ามสมรู้ร่วมคิดกับผู้เล่นอื่นเพื่อโกงระบบ</li>
                <li>ห้ามพยายามเจาะระบบหรือโจมตีเซิร์ฟเวอร์</li>
                <li>ห้ามใช้หลายบัญชีเพื่อรับโบนัสซ้ำซ้อน</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">5. การระงับบัญชี</h2>
            <p className="text-slate-300">
                ทีมงานขอสงวนสิทธิ์ในการระงับหรือยกเลิกบัญชีที่ละเมิดข้อกำหนด
                โดยไม่ต้องแจ้งให้ทราบล่วงหน้า
            </p>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">6. การเปลี่ยนแปลงข้อกำหนด</h2>
            <p className="text-slate-300">
                ทีมงานขอสงวนสิทธิ์ในการเปลี่ยนแปลงข้อกำหนดได้ตลอดเวลา
                การใช้งานต่อหลังจากมีการเปลี่ยนแปลงถือว่าคุณยอมรับข้อกำหนดใหม่
            </p>
        </section>

        <p className="text-slate-500 text-sm mt-8">อัปเดตล่าสุด: ธันวาคม 2024</p>
    </div>
);

const PrivacyPolicy = () => (
    <div className="prose prose-invert max-w-none">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Shield className="text-blue-500" /> นโยบายความเป็นส่วนตัว
        </h1>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">1. ข้อมูลที่เราเก็บรวบรวม</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li><strong>ข้อมูลบัญชี:</strong> ชื่อ, เบอร์โทรศัพท์, อีเมล</li>
                <li><strong>ข้อมูลการเงิน:</strong> ชื่อบัญชีธนาคาร, เลขบัญชี</li>
                <li><strong>ข้อมูลการใช้งาน:</strong> ประวัติการเดิมพัน, การเข้าสู่ระบบ</li>
                <li><strong>ข้อมูลอุปกรณ์:</strong> IP Address, ข้อมูลเบราว์เซอร์</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">2. วัตถุประสงค์ในการใช้ข้อมูล</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li>ให้บริการและปรับปรุงแพลตฟอร์ม</li>
                <li>ยืนยันตัวตนและป้องกันการทุจริต</li>
                <li>ประมวลผลธุรกรรมการเงิน</li>
                <li>ติดต่อสื่อสารเกี่ยวกับบริการ</li>
                <li>ปฏิบัติตามกฎหมายที่เกี่ยวข้อง</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">3. การปกป้องข้อมูล</h2>
            <p className="text-slate-300">
                เราใช้มาตรการรักษาความปลอดภัยที่เหมาะสมเพื่อปกป้องข้อมูลของคุณ รวมถึง:
            </p>
            <ul className="text-slate-300 list-disc list-inside space-y-2 mt-2">
                <li>การเข้ารหัสข้อมูล (Encryption)</li>
                <li>การยืนยันตัวตนแบบปลอดภัย</li>
                <li>การจำกัดการเข้าถึงข้อมูล</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">4. การเปิดเผยข้อมูล</h2>
            <p className="text-slate-300">
                เราจะไม่ขายหรือให้เช่าข้อมูลส่วนบุคคลของคุณ
                แต่อาจเปิดเผยข้อมูลเมื่อ:
            </p>
            <ul className="text-slate-300 list-disc list-inside space-y-2 mt-2">
                <li>ได้รับความยินยอมจากคุณ</li>
                <li>ตามคำสั่งศาลหรือหน่วยงานรัฐ</li>
                <li>เพื่อป้องกันการทุจริต</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">5. สิทธิของคุณ</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li>ขอเข้าถึงข้อมูลของคุณ</li>
                <li>ขอแก้ไขข้อมูลที่ไม่ถูกต้อง</li>
                <li>ขอลบบัญชีและข้อมูล</li>
                <li>คัดค้านการใช้ข้อมูล</li>
            </ul>
        </section>

        <p className="text-slate-500 text-sm mt-8">อัปเดตล่าสุด: ธันวาคม 2024</p>
    </div>
);

const ResponsibleGaming = () => (
    <div className="prose prose-invert max-w-none">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Heart className="text-red-500" /> การเล่นอย่างรับผิดชอบ
        </h1>

        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-8">
            <div className="flex items-start gap-3">
                <AlertTriangle className="text-yellow-500 flex-shrink-0 mt-1" />
                <p className="text-yellow-200 text-sm">
                    การเดิมพันควรเป็นเพียงความบันเทิง ไม่ใช่วิธีหาเงิน
                    หากคุณรู้สึกว่าไม่สามารถควบคุมการเล่นได้ กรุณาขอความช่วยเหลือ
                </p>
            </div>
        </div>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">🎯 หลักการเล่นอย่างรับผิดชอบ</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li>ตั้งงบประมาณการเล่นและยึดมั่นในงบนั้น</li>
                <li>อย่าไล่ตามการเสีย (Don't chase losses)</li>
                <li>พักจากการเล่นเป็นประจำ</li>
                <li>อย่าเล่นเมื่อเมาหรืออารมณ์เสีย</li>
                <li>รักษาสมดุลระหว่างการเล่นและชีวิตประจำวัน</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">⚠️ สัญญาณเตือนการติดพนัน</h2>
            <ul className="text-slate-300 list-disc list-inside space-y-2">
                <li>เล่นด้วยเงินที่ใช้สำหรับค่าใช้จ่ายจำเป็น</li>
                <li>ไม่สามารถหยุดเล่นได้แม้อยากหยุด</li>
                <li>โกหกคนรอบข้างเกี่ยวกับการเล่น</li>
                <li>กู้เงินมาเพื่อเล่นต่อ</li>
                <li>รู้สึกกระวนกระวายเมื่อไม่ได้เล่น</li>
                <li>ละเลยหน้าที่การงานหรือครอบครัว</li>
            </ul>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">🛡️ เครื่องมือช่วยเหลือ</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <h3 className="font-bold text-white mb-2">ตั้งขีดจำกัด</h3>
                    <p className="text-slate-400 text-sm">
                        ติดต่อทีมงานเพื่อตั้งขีดจำกัดการฝากเงินรายวัน/รายสัปดาห์
                    </p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <h3 className="font-bold text-white mb-2">พักการเล่น</h3>
                    <p className="text-slate-400 text-sm">
                        ขอระงับบัญชีชั่วคราว 24 ชม. - 6 เดือน
                    </p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <h3 className="font-bold text-white mb-2">ปิดบัญชีถาวร</h3>
                    <p className="text-slate-400 text-sm">
                        ขอปิดบัญชีถาวรหากต้องการหยุดเล่นตลอดไป
                    </p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <h3 className="font-bold text-white mb-2">ประวัติการเล่น</h3>
                    <p className="text-slate-400 text-sm">
                        ดูประวัติการเดิมพันและการใช้จ่ายได้ตลอดเวลา
                    </p>
                </div>
            </div>
        </section>

        <section className="mb-8">
            <h2 className="text-lg font-bold text-white mb-3">📞 ขอความช่วยเหลือ</h2>
            <p className="text-slate-300 mb-4">
                หากคุณหรือคนที่คุณรู้จักมีปัญหาเกี่ยวกับการพนัน กรุณาติดต่อ:
            </p>
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <p className="text-white font-bold">สายด่วนสุขภาพจิต</p>
                <p className="text-green-400 text-2xl font-mono">1323</p>
                <p className="text-slate-400 text-sm mt-1">ให้บริการ 24 ชั่วโมง</p>
            </div>
        </section>

        <p className="text-slate-500 text-sm mt-8">อัปเดตล่าสุด: ธันวาคม 2024</p>
    </div>
);

export default TermsView;
