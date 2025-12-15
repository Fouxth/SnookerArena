// ============================================================================
// SNOOKER ARENA - REAL API CLIENT
// ============================================================================

const API_BASE = 'http://localhost:3001/api';

// Token management
const getToken = () => localStorage.getItem('snooker_token');
const setToken = (token) => localStorage.setItem('snooker_token', token);
const removeToken = () => localStorage.removeItem('snooker_token');

// Fetch helper with auth
const fetchAPI = async (endpoint, options = {}) => {
    const token = getToken();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || 'Request failed');
    }

    return response.json();
};

// ============================================================================
// BUSINESS LOGIC - SINGLE ODDS PRICE CALCULATION
// ============================================================================

/**
 * Calculate profit based on Single Odds Price logic
 * @param {number} stake - Amount of coins bet
 * @param {string} priceFraction - e.g., "5/4", "10/9"
 * @param {'P1'|'P2'} betSide - Which side user is betting on
 * @param {'P1'|'P2'} favSide - Which side is favorite
 * @returns {{profit: number, potentialReturn: number, isFavorite: boolean}}
 */
export const calculateOdds = (stake, priceFraction, betSide, favSide) => {
    const [numerator, denominator] = priceFraction.split('/').map(Number);
    const isFavorite = betSide === favSide;

    let profit;
    if (isFavorite) {
        // Favorite pays less (denominator/numerator of stake)
        profit = stake * (denominator / numerator);
    } else {
        // Underdog pays more (numerator/denominator of stake)
        profit = stake * (numerator / denominator);
    }

    return {
        profit: Math.floor(profit),
        potentialReturn: stake + Math.floor(profit),
        isFavorite
    };
};

// ============================================================================
// I18N - MULTI-LANGUAGE SUPPORT (kept from original)
// ============================================================================

export const messages = {
    en: {
        rewardPoints: 'Reward Points',
        topUp: 'Top Up',
        heroTitle: 'Coin Battle: Cheer to Win!',
        heroSubtitle: 'Join the ultimate snooker betting experience and earn rewards',
        todayMatches: "Today's Matches",
        enterMatch: 'Enter',
        hotMatches: '🔥 Hot Matches',
        searchPlaceholder: 'Search players or tournaments...',
        all: 'All',
        live: 'LIVE',
        upcoming: 'Upcoming',
        ended: 'Ended',
        sortByDate: 'Sort by Date',
        sortByPopularity: 'Sort by Popularity',
        noMatches: 'No matches found',
        tryDifferentFilter: 'Try a different filter or search term',
        showLiveOnly: 'Show LIVE only',
        showingLiveOnly: 'Showing LIVE only',
        back: 'Back',
        watchLive: 'Watch Live',
        stopStream: 'Stop Stream',
        frameScore: 'FRAME SCORE',
        favorite: 'FAV',
        underdog: 'UND',
        betNow: 'Bet Now',
        winner: 'Winner',
        yourRank: 'YOUR RANK',
        recentActivity: 'Recent Activity',
        noActivity: 'No activity yet',
        placeBet: 'Place Your Bet',
        cheerFor: 'Cheer for',
        stakeAmount: 'Stake Amount',
        available: 'Available',
        allIn: 'All In',
        risk: 'Risk',
        potentialProfit: 'Potential Profit',
        potentialReward: 'Potential Reward Points',
        confirmBet: 'Confirm Bet',
        cancel: 'Cancel',
        topUpTitle: 'Top Up Coins',
        enterAmount: 'Enter Amount',
        currentBalance: 'Current Balance',
        generateQR: 'Generate QR Code',
        scanToPay: 'Scan QR to Pay',
        simulateSuccess: 'Simulate Success',
        winnerTitle: 'Winner!',
        congratulations: 'Congratulations',
        finalScore: 'Final Score',
        ok: 'OK',
        profile: 'My Profile',
        memberSince: 'Member Since',
        coins: 'Coins',
        statistics: 'Statistics',
        winRate: 'Win Rate',
        totalBets: 'Total Bets',
        won: 'Won',
        lost: 'Lost',
        totalStaked: 'Total Staked',
        totalWon: 'Total Won',
        netProfit: 'Net Profit',
        betHistory: 'Bet History',
        pending: 'Pending',
        editProfile: 'Edit Profile',
        leaderboard: 'Leaderboard',
        topPlayers: 'Top Players',
        topWinners: 'Most Wins',
        topEarners: 'Top Earners',
        bestWinRate: 'Best Win Rate',
        mostActive: 'Most Active',
        you: 'You',
        bets: 'bets',
        wins: 'wins',
        notifications: 'Notifications',
        markAllRead: 'Mark all as read',
        noNotifications: 'No notifications',
        betWon: 'You won a bet!',
        betLost: 'Bet lost',
        matchStarting: 'Match starting soon',
        topupSuccess: 'Top-up successful',
        adminPanel: 'Admin Panel',
        createMatch: 'Create New Match',
        manageMatches: 'Manage Matches',
        tournamentName: 'Tournament Name',
        player1: 'Player 1',
        player2: 'Player 2',
        liveURL: 'Live URL',
        oddsPrice: 'Odds Price',
        favoriteSide: 'Favorite Side',
        createButton: 'Create Match',
        updateScore: 'Update Score',
        updateOdds: 'Update Odds',
        updateLiveUrl: 'Update URL',
        toggleFav: 'Toggle Favorite',
        setLive: 'Set LIVE',
        setUpcoming: 'Set UPCOMING',
        lockBetting: 'Lock Betting',
        unlockBetting: 'Unlock Betting',
        announceWinner: 'Announce Winner',
        p1Win: 'P1 Win',
        p2Win: 'P2 Win',
        matchEnded: 'Match Ended',
        logout: 'Logout',
        login: 'Login',
        register: 'Register',
        help: 'Help',
        // Auth & Registration
        phone: 'Phone Number',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        referralCode: 'Referral Code',
        bank: 'Bank Account',
        bankAccountNumber: 'Bank Account Number',
        bankAccountName: 'Account Name',
        howDidYouHear: 'How did you hear about us?',
        loginTitle: 'Login',
        loginSubtitle: 'Login to start playing',
        registerTitle: 'Register',
        registerSubtitle: 'Create new account to start playing',
        noAccount: "Don't have an account?",
        haveAccount: 'Already have an account?',
        contactSupport: 'Having problems? Contact us',
        demoAccounts: 'Demo Accounts',
    },
    th: {
        rewardPoints: 'แต้มรางวัล',
        topUp: 'เติมเหรียญ',
        heroTitle: 'Coin Battle: เชียร์ให้สุด!',
        heroSubtitle: 'ร่วมสนุกทายผลการแข่งขันสนุ๊กเกอร์ระดับโลก พร้อมรับของรางวัลมากมาย',
        todayMatches: 'รายการแข่งขันวันนี้',
        enterMatch: 'เข้าชม',
        hotMatches: '🔥 แมตช์ฮอต',
        searchPlaceholder: 'ค้นหาผู้เล่นหรือทัวร์นาเมนต์...',
        all: 'ทั้งหมด',
        live: 'สด',
        upcoming: 'เร็วๆ นี้',
        ended: 'จบแล้ว',
        sortByDate: 'เรียงตามวันที่',
        sortByPopularity: 'เรียงตามความนิยม',
        noMatches: 'ไม่พบรายการแข่งขัน',
        tryDifferentFilter: 'ลองใช้ตัวกรองหรือคำค้นหาอื่น',
        showLiveOnly: 'แสดงเฉพาะ LIVE',
        showingLiveOnly: 'แสดง LIVE เท่านั้น',
        back: 'กลับ',
        watchLive: 'ดูถ่ายทอดสด',
        stopStream: 'ปิดถ่ายทอดสด',
        frameScore: 'คะแนนเฟรม',
        favorite: 'ต่อ',
        underdog: 'รอง',
        betNow: 'ลงเหรียญ',
        winner: 'ผู้ชนะ',
        yourRank: 'อันดับของคุณ',
        recentActivity: 'ประวัติการเล่นล่าสุด',
        noActivity: 'ยังไม่มีรายการ',
        placeBet: 'ทายผลผู้ชนะ',
        cheerFor: 'เชียร์',
        stakeAmount: 'จำนวนเหรียญ',
        available: 'มีอยู่',
        allIn: 'ทั้งหมด',
        risk: 'เสี่ยงเสีย',
        potentialProfit: 'กำไรคาดหวัง',
        potentialReward: 'แต้มรางวัลที่คาดว่าจะได้',
        confirmBet: 'ยืนยันการเชียร์',
        cancel: 'ยกเลิก',
        topUpTitle: 'เติมเหรียญ',
        enterAmount: 'ระบุจำนวนเงิน',
        currentBalance: 'ยอดคงเหลือ',
        generateQR: 'สร้าง QR Code',
        scanToPay: 'สแกน QR เพื่อจ่ายเงิน',
        simulateSuccess: 'จำลองโอนสำเร็จ',
        winnerTitle: 'ผู้ชนะ!',
        congratulations: 'ยินดีด้วย',
        finalScore: 'คะแนนสุดท้าย',
        ok: 'ตกลง',
        profile: 'โปรไฟล์ของฉัน',
        memberSince: 'สมาชิกตั้งแต่',
        coins: 'เหรียญ',
        statistics: 'สถิติการเล่น',
        winRate: 'อัตราชนะ',
        totalBets: 'จำนวนการแทงทั้งหมด',
        won: 'ชนะ',
        lost: 'แพ้',
        totalStaked: 'เงินเดิมพันทั้งหมด',
        totalWon: 'เงินที่ได้รับทั้งหมด',
        netProfit: 'กำไรสุทธิ',
        betHistory: 'ประวัติการแทง',
        pending: 'รอผล',
        editProfile: 'แก้ไขโปรไฟล์',
        leaderboard: 'กระดานผู้นำ',
        topPlayers: 'ผู้เล่นที่ดีที่สุด',
        topWinners: 'ชนะมากสุด',
        topEarners: 'รวยที่สุด',
        bestWinRate: 'อัตราชนะสูงสุด',
        mostActive: 'แทงบ่อยสุด',
        you: 'คุณ',
        bets: 'การแทง',
        wins: 'ชนะ',
        notifications: 'การแจ้งเตือน',
        markAllRead: 'อ่านทั้งหมดแล้ว',
        noNotifications: 'ไม่มีการแจ้งเตือน',
        betWon: 'คุณชนะการแทง!',
        betLost: 'คุณแพ้การแทง',
        matchStarting: 'แมตช์กำลังจะเริ่ม',
        topupSuccess: 'เติมเงินสำเร็จ',
        adminPanel: 'หน้าแอดมิน',
        createMatch: 'สร้างแมตช์ใหม่',
        manageMatches: 'จัดการแมตช์',
        tournamentName: 'ชื่อรายการ',
        player1: 'ผู้เล่น 1',
        player2: 'ผู้เล่น 2',
        liveURL: 'ลิงก์ถ่ายทอดสด',
        oddsPrice: 'ราคาต่อรอง',
        favoriteSide: 'ฝั่งต่อ',
        createButton: 'สร้างแมตช์',
        updateScore: 'อัพเดทคะแนน',
        updateOdds: 'อัพเดทราคา',
        updateLiveUrl: 'อัพเดท URL',
        toggleFav: 'สลับฝั่งต่อ',
        setLive: 'เปิดสด',
        setUpcoming: 'ตั้งเป็นเร็วๆนี้',
        lockBetting: 'ปิดรับแทง',
        unlockBetting: 'เปิดรับแทง',
        announceWinner: 'ประกาศผู้ชนะ',
        p1Win: 'P1 ชนะ',
        p2Win: 'P2 ชนะ',
        matchEnded: 'จบการแข่งขัน',
        logout: 'ออกจากระบบ',
        login: 'เข้าสู่ระบบ',
        register: 'สมัครสมาชิก',
        help: 'ช่วยเหลือ',
        // Auth & Registration
        phone: 'เบอร์โทรศัพท์',
        password: 'รหัสผ่าน',
        confirmPassword: 'ยืนยันรหัสผ่าน',
        referralCode: 'รหัสแนะนำ',
        bank: 'บัญชีธนาคาร',
        bankAccountNumber: 'เลขบัญชีธนาคาร',
        bankAccountName: 'ชื่อบัญชี',
        howDidYouHear: 'รู้จักเราจากที่ไหน?',
        loginTitle: 'เข้าสู่ระบบ',
        loginSubtitle: 'เข้าสู่ระบบเพื่อเริ่มเล่น',
        registerTitle: 'สมัครสมาชิก',
        registerSubtitle: 'สร้างบัญชีใหม่เพื่อเริ่มเล่น',
        noAccount: 'ยังไม่มีบัญชี?',
        haveAccount: 'มีบัญชีแล้ว?',
        contactSupport: 'พบปัญหากรุณาติดต่อ',
        demoAccounts: 'บัญชีทดลอง',
    },
    zh: {
        rewardPoints: '奖励积分',
        topUp: '充值',
        heroTitle: 'Coin Battle: 加油赢大奖!',
        heroSubtitle: '加入世界级斯诺克竞猜体验，赢取丰厚奖励',
        todayMatches: '今日赛事',
        enterMatch: '进入',
        hotMatches: '🔥 热门比赛',
        searchPlaceholder: '搜索球员或锦标赛...',
        all: '全部',
        live: '直播',
        upcoming: '即将开始',
        ended: '已结束',
        sortByDate: '按日期排序',
        sortByPopularity: '按热度排序',
        noMatches: '未找到比赛',
        tryDifferentFilter: '请尝试其他筛选条件',
        showLiveOnly: '仅显示直播',
        showingLiveOnly: '正在显示直播',
        back: '返回',
        watchLive: '观看直播',
        stopStream: '停止直播',
        frameScore: '局分',
        favorite: '让分',
        underdog: '受让',
        betNow: '立即投注',
        winner: '获胜者',
        yourRank: '您的排名',
        recentActivity: '最近活动',
        noActivity: '暂无活动',
        placeBet: '进行投注',
        cheerFor: '支持',
        stakeAmount: '投注金额',
        available: '可用',
        allIn: '全押',
        risk: '风险',
        potentialProfit: '预期收益',
        potentialReward: '预期奖励积分',
        confirmBet: '确认投注',
        cancel: '取消',
        topUpTitle: '充值金币',
        enterAmount: '输入金额',
        currentBalance: '当前余额',
        generateQR: '生成二维码',
        scanToPay: '扫码支付',
        simulateSuccess: '模拟成功',
        winnerTitle: '获胜者!',
        congratulations: '恭喜',
        finalScore: '最终比分',
        ok: '确定',
        profile: '我的资料',
        memberSince: '注册时间',
        coins: '金币',
        statistics: '统计数据',
        winRate: '胜率',
        totalBets: '总投注次数',
        won: '赢',
        lost: '输',
        totalStaked: '总投注额',
        totalWon: '总赢额',
        netProfit: '净利润',
        betHistory: '投注历史',
        pending: '待定',
        editProfile: '编辑资料',
        leaderboard: '排行榜',
        topPlayers: '顶级玩家',
        topWinners: '赢最多',
        topEarners: '赚最多',
        bestWinRate: '最高胜率',
        mostActive: '最活跃',
        you: '您',
        bets: '注',
        wins: '胜',
        notifications: '通知',
        markAllRead: '全部标为已读',
        noNotifications: '暂无通知',
        betWon: '您赢了!',
        betLost: '投注失败',
        matchStarting: '比赛即将开始',
        topupSuccess: '充值成功',
        adminPanel: '管理后台',
        createMatch: '创建比赛',
        manageMatches: '管理比赛',
        tournamentName: '锦标赛名称',
        player1: '选手1',
        player2: '选手2',
        liveURL: '直播链接',
        oddsPrice: '赔率',
        favoriteSide: '让分方',
        createButton: '创建比赛',
        updateScore: '更新比分',
        updateOdds: '更新赔率',
        updateLiveUrl: '更新链接',
        toggleFav: '切换让分',
        setLive: '设为直播',
        setUpcoming: '设为即将开始',
        lockBetting: '锁定投注',
        unlockBetting: '解锁投注',
        announceWinner: '公布获胜者',
        p1Win: '选手1胜',
        p2Win: '选手2胜',
        matchEnded: '比赛结束',
        logout: '退出登录',
        login: '登录',
        register: '注册',
        help: '帮助',
        // Auth & Registration
        phone: '手机号码',
        password: '密码',
        confirmPassword: '确认密码',
        referralCode: '推荐码',
        bank: '银行账户',
        bankAccountNumber: '银行账号',
        bankAccountName: '账户名',
        howDidYouHear: '您从哪里知道我们？',
        loginTitle: '登录',
        loginSubtitle: '登录开始游戏',
        registerTitle: '注册',
        registerSubtitle: '创建新账户开始游戏',
        noAccount: '还没有账户？',
        haveAccount: '已有账户？',
        contactSupport: '遇到问题请联系我们',
        demoAccounts: '演示账户',
    },
    id: {
        rewardPoints: 'Poin Hadiah',
        topUp: 'Isi Ulang',
        heroTitle: 'Coin Battle: Dukung dan Menang!',
        heroSubtitle: 'Ikuti pengalaman taruhan snooker terbaik dan raih hadiah',
        todayMatches: 'Pertandingan Hari Ini',
        enterMatch: 'Masuk',
        hotMatches: '🔥 Pertandingan Panas',
        searchPlaceholder: 'Cari pemain atau turnamen...',
        all: 'Semua',
        live: 'LIVE',
        upcoming: 'Segera',
        ended: 'Selesai',
        sortByDate: 'Urutkan Tanggal',
        sortByPopularity: 'Urutkan Popularitas',
        noMatches: 'Tidak ada pertandingan',
        tryDifferentFilter: 'Coba filter lain',
        showLiveOnly: 'Tampilkan LIVE saja',
        showingLiveOnly: 'Menampilkan LIVE saja',
        back: 'Kembali',
        watchLive: 'Tonton Live',
        stopStream: 'Hentikan Stream',
        frameScore: 'SKOR FRAME',
        favorite: 'UNGGUL',
        underdog: 'BAWAH',
        betNow: 'Taruhan Sekarang',
        winner: 'Pemenang',
        yourRank: 'PERINGKAT ANDA',
        recentActivity: 'Aktivitas Terbaru',
        noActivity: 'Belum ada aktivitas',
        placeBet: 'Pasang Taruhan',
        cheerFor: 'Dukung',
        stakeAmount: 'Jumlah Taruhan',
        available: 'Tersedia',
        allIn: 'Semua',
        risk: 'Risiko',
        potentialProfit: 'Keuntungan Potensial',
        potentialReward: 'Poin Hadiah Potensial',
        confirmBet: 'Konfirmasi',
        cancel: 'Batal',
        topUpTitle: 'Isi Ulang Koin',
        enterAmount: 'Masukkan Jumlah',
        currentBalance: 'Saldo Saat Ini',
        generateQR: 'Buat Kode QR',
        scanToPay: 'Scan QR untuk Bayar',
        simulateSuccess: 'Simulasi Sukses',
        winnerTitle: 'Pemenang!',
        congratulations: 'Selamat',
        finalScore: 'Skor Akhir',
        ok: 'OK',
        profile: 'Profil Saya',
        memberSince: 'Anggota Sejak',
        coins: 'Koin',
        statistics: 'Statistik',
        winRate: 'Rasio Menang',
        totalBets: 'Total Taruhan',
        won: 'Menang',
        lost: 'Kalah',
        totalStaked: 'Total Dipertaruhkan',
        totalWon: 'Total Kemenangan',
        netProfit: 'Keuntungan Bersih',
        betHistory: 'Riwayat Taruhan',
        pending: 'Tertunda',
        editProfile: 'Edit Profil',
        leaderboard: 'Papan Peringkat',
        topPlayers: 'Pemain Terbaik',
        topWinners: 'Menang Terbanyak',
        topEarners: 'Penghasil Terbesar',
        bestWinRate: 'Rasio Menang Terbaik',
        mostActive: 'Paling Aktif',
        you: 'Anda',
        bets: 'taruhan',
        wins: 'menang',
        notifications: 'Notifikasi',
        markAllRead: 'Tandai semua dibaca',
        noNotifications: 'Tidak ada notifikasi',
        betWon: 'Anda menang!',
        betLost: 'Taruhan kalah',
        matchStarting: 'Pertandingan segera dimulai',
        topupSuccess: 'Isi ulang berhasil',
        adminPanel: 'Panel Admin',
        createMatch: 'Buat Pertandingan',
        manageMatches: 'Kelola Pertandingan',
        tournamentName: 'Nama Turnamen',
        player1: 'Pemain 1',
        player2: 'Pemain 2',
        liveURL: 'URL Live',
        oddsPrice: 'Harga Odds',
        favoriteSide: 'Sisi Favorit',
        createButton: 'Buat Pertandingan',
        updateScore: 'Perbarui Skor',
        updateOdds: 'Perbarui Odds',
        updateLiveUrl: 'Perbarui URL',
        toggleFav: 'Ganti Favorit',
        setLive: 'Set LIVE',
        setUpcoming: 'Set SEGERA',
        lockBetting: 'Kunci Taruhan',
        unlockBetting: 'Buka Taruhan',
        announceWinner: 'Umumkan Pemenang',
        p1Win: 'P1 Menang',
        p2Win: 'P2 Menang',
        matchEnded: 'Pertandingan Selesai',
        logout: 'Keluar',
        login: 'Masuk',
        register: 'Daftar',
        help: 'Bantuan',
        // Auth & Registration
        phone: 'Nomor Telepon',
        password: 'Kata Sandi',
        confirmPassword: 'Konfirmasi Kata Sandi',
        referralCode: 'Kode Referral',
        bank: 'Akun Bank',
        bankAccountNumber: 'Nomor Rekening',
        bankAccountName: 'Nama Rekening',
        howDidYouHear: 'Dari mana Anda mengetahui kami?',
        loginTitle: 'Masuk',
        loginSubtitle: 'Masuk untuk mulai bermain',
        registerTitle: 'Daftar',
        registerSubtitle: 'Buat akun baru untuk mulai bermain',
        noAccount: 'Belum punya akun?',
        haveAccount: 'Sudah punya akun?',
        contactSupport: 'Ada masalah? Hubungi kami',
        demoAccounts: 'Akun Demo',
    },
    my: {
        rewardPoints: 'ဆုအမှတ်များ',
        topUp: 'ငွေဖြည့်ရန်',
        heroTitle: 'Coin Battle: အားပေးပြီး အနိုင်ရယူပါ!',
        heroSubtitle: 'ကမ္ဘာ့အဆင့် စနူကာ လောင်းကစားအတွေ့အကြုံကို ပါဝင်ပြီး ဆုလက်ဆောင်များရယူပါ',
        todayMatches: 'ယနေ့ပွဲစဉ်များ',
        enterMatch: 'ဝင်ရောက်',
        hotMatches: '🔥 ဟော့ပွဲစဉ်များ',
        searchPlaceholder: 'ကစားသမားများ သို့မဟုတ် ပြိုင်ပွဲများ ရှာပါ...',
        all: 'အားလုံး',
        live: 'တိုက်ရိုက်',
        upcoming: 'မကြာမီ',
        ended: 'ပြီးဆုံး',
        sortByDate: 'ရက်စွဲအလိုက်',
        sortByPopularity: 'ရေပန်းစားမှုအလိုက်',
        noMatches: 'ပွဲစဉ်မတွေ့ပါ',
        tryDifferentFilter: 'အခြား filter စမ်းကြည့်ပါ',
        showLiveOnly: 'LIVE သာပြရန်',
        showingLiveOnly: 'LIVE သာပြနေသည်',
        back: 'နောက်သို့',
        watchLive: 'တိုက်ရိုက်ကြည့်',
        stopStream: 'ရပ်တန့်ရန်',
        frameScore: 'ဖရိမ်ရမှတ်',
        favorite: 'ပေးသာ',
        underdog: 'ရှုံးသာ',
        betNow: 'အလောင်းထိုးရန်',
        winner: 'အနိုင်ရ',
        yourRank: 'သင့်အဆင့်',
        recentActivity: 'မကြာသေးခင်လှုပ်ရှားမှု',
        noActivity: 'လှုပ်ရှားမှုမရှိသေးပါ',
        placeBet: 'လောင်းကြေးထိုးရန်',
        cheerFor: 'အားပေးရန်',
        stakeAmount: 'လောင်းကြေးပမာဏ',
        available: 'ရနိုင်သော',
        allIn: 'အားလုံး',
        risk: 'စွန့်စားမှု',
        potentialProfit: 'မျှော်မှန်းအမြတ်',
        potentialReward: 'မျှော်မှန်းဆုအမှတ်',
        confirmBet: 'အတည်ပြုရန်',
        cancel: 'ပယ်ဖျက်',
        topUpTitle: 'ဒင်္ဂါးများဖြည့်ရန်',
        enterAmount: 'ပမာဏထည့်ရန်',
        currentBalance: 'လက်ကျန်ငွေ',
        generateQR: 'QR ထုတ်ရန်',
        scanToPay: 'QR စကန်ဖတ်ရန်',
        simulateSuccess: 'အောင်မြင်',
        winnerTitle: 'အနိုင်ရ!',
        congratulations: 'ဂုဏ်ယူပါတယ်',
        finalScore: 'နောက်ဆုံးရမှတ်',
        ok: 'အိုကေ',
        profile: 'ကျွန်ုပ်ပရိုဖိုင်',
        memberSince: 'အဖွဲ့ဝင်ဖြစ်သည်',
        coins: 'ဒင်္ဂါးများ',
        statistics: 'စာရင်းအင်း',
        winRate: 'အနိုင်ရနှုန်း',
        totalBets: 'စုစုပေါင်းအလောင်း',
        won: 'အနိုင်',
        lost: 'အရှုံး',
        totalStaked: 'စုစုပေါင်းလောင်းကြေး',
        totalWon: 'စုစုပေါင်းအနိုင်',
        netProfit: 'အသားတင်အမြတ်',
        betHistory: 'လောင်းကြေးမှတ်တမ်း',
        pending: 'စောင့်ဆိုင်းဆဲ',
        editProfile: 'ပြင်ဆင်ရန်',
        leaderboard: 'ထိပ်တန်းစာရင်း',
        topPlayers: 'ထိပ်တန်းကစားသမား',
        topWinners: 'အနိုင်အများဆုံး',
        topEarners: 'ရရှိအများဆုံး',
        bestWinRate: 'အနိုင်နှုန်းမြင့်ဆုံး',
        mostActive: 'အတက်ကြွဆုံး',
        you: 'သင်',
        bets: 'အလောင်း',
        wins: 'အနိုင်',
        notifications: 'အကြောင်းကြားချက်',
        markAllRead: 'အားလုံးဖတ်ပြီး',
        noNotifications: 'အကြောင်းကြားချက်မရှိ',
        betWon: 'သင်အနိုင်ရပြီ!',
        betLost: 'သင်ရှုံးပြီ',
        matchStarting: 'ပွဲစဉ်မကြာမီစတင်မည်',
        topupSuccess: 'ငွေဖြည့်ပြီး',
        adminPanel: 'စီမံခန့်ခွဲမှု',
        createMatch: 'ပွဲစဉ်ဖန်တီး',
        manageMatches: 'ပွဲစဉ်စီမံ',
        tournamentName: 'ပြိုင်ပွဲအမည်',
        player1: 'ကစားသမား ၁',
        player2: 'ကစားသမား ၂',
        liveURL: 'တိုက်ရိုက်လင့်',
        oddsPrice: 'အော့ဒ်ဈေးနှုန်း',
        favoriteSide: 'ပေးသာဘက်',
        createButton: 'ဖန်တီးရန်',
        updateScore: 'ရမှတ်ပြင်ရန်',
        updateOdds: 'အော့ဒ်ပြင်ရန်',
        updateLiveUrl: 'လင့်ပြင်ရန်',
        toggleFav: 'ပြောင်းရန်',
        setLive: 'တိုက်ရိုက်',
        setUpcoming: 'မကြာမီ',
        lockBetting: 'ပိတ်ရန်',
        unlockBetting: 'ဖွင့်ရန်',
        announceWinner: 'အနိုင်ရကြေညာ',
        p1Win: 'P1 နိုင်',
        p2Win: 'P2 နိုင်',
        matchEnded: 'ပွဲပြီး',
        logout: 'ထွက်ရန်',
        login: 'ဝင်ရောက်',
        register: 'စာရင်းသွင်း',
        help: 'အကူအညီ',
        // Auth & Registration
        phone: 'ဖုန်းနံပါတ်',
        password: 'စကားဝှက်',
        confirmPassword: 'စကားဝှက်အတည်ပြု',
        referralCode: 'ရည်ညွှန်းကုဒ်',
        bank: 'ဘဏ်အကောင့်',
        bankAccountNumber: 'ဘဏ်အကောင့်နံပါတ်',
        bankAccountName: 'အကောင့်အမည်',
        howDidYouHear: 'ကျွန်ုပ်တို့ကို ဘယ်ကနေသိခဲ့သလဲ?',
        loginTitle: 'ဝင်ရောက်',
        loginSubtitle: 'ကစားရန် ဝင်ရောက်ပါ',
        registerTitle: 'စာရင်းသွင်း',
        registerSubtitle: 'ကစားရန် အကောင့်အသစ်ဖွင့်ပါ',
        noAccount: 'အကောင့်မရှိသေးဘူးလား?',
        haveAccount: 'အကောင့်ရှိပြီးသားလား?',
        contactSupport: 'ပြဿနာရှိပါက ဆက်သွယ်ပါ',
        demoAccounts: 'စမ်းသပ်အကောင့်များ',
    }
};

// Language metadata for selector
export const languages = [
    { code: 'th', name: 'ไทย', flag: '🇹🇭' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
    { code: 'my', name: 'မြန်မာ', flag: '🇲🇲' }
];


// ============================================================================
// API METHODS
// ============================================================================

// Transform match data from snake_case to camelCase
const transformMatch = (match) => ({
    id: match.id,
    tournament: match.tournament,
    player1Name: match.player1_name,
    player1Avatar: match.player1_avatar,
    player2Name: match.player2_name,
    player2Avatar: match.player2_avatar,
    status: match.status,
    scorePlayer1: match.score_player1,
    scorePlayer2: match.score_player2,
    priceFraction: match.price_fraction,
    favSide: match.fav_side,
    liveUrl: match.live_url,
    totalGames: match.total_games,
    startTime: match.start_time,
    betCount: match.bet_count || 0,
    totalStaked: match.total_staked || 0,
    bettingLocked: match.betting_locked === 1,
    winnerSide: match.winner_side,
    createdAt: match.created_at,
    updatedAt: match.updated_at
});

// Transform user data
const transformUser = (user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    coins: user.coins,
    rewardPoints: user.reward_points,
    role: user.role,
    avatarUrl: user.avatar_url,
    totalBets: user.total_bets,
    wonBets: user.won_bets,
    lostBets: user.lost_bets,
    totalStaked: user.total_staked,
    totalWon: user.total_won,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
    winRate: user.winRate || (user.total_bets > 0 ? ((user.won_bets / user.total_bets) * 100).toFixed(1) : 0),
    netProfit: user.netProfit || (user.total_won - user.total_staked)
});

// Transform bet entry
const transformBetEntry = (bet) => ({
    id: bet.id,
    userId: bet.user_id,
    matchId: bet.match_id,
    side: bet.side,
    stakeCoins: bet.stake_coins,
    priceFractionSnapshot: bet.price_fraction_snapshot,
    favSideAtBet: bet.fav_side_at_bet,
    status: bet.status,
    rewardPointsAwarded: bet.reward_points_awarded,
    createdAt: bet.created_at,
    settledAt: bet.settled_at
});

const API = {
    // ==================== AUTH ====================

    async login(email, password) {
        const result = await fetchAPI('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        setToken(result.token);
        return { user: transformUser(result.user), token: result.token };
    },

    async register(registrationData) {
        const result = await fetchAPI('/auth/register', {
            method: 'POST',
            body: JSON.stringify(registrationData)
        });
        setToken(result.token);
        return { user: transformUser(result.user), token: result.token };
    },

    async logout() {
        removeToken();
    },

    isAuthenticated() {
        return !!getToken();
    },

    // ==================== USER ====================

    async getUser() {
        try {
            const result = await fetchAPI('/auth/me');
            return transformUser(result.user);
        } catch (error) {
            // If not authenticated, return guest user
            return {
                id: 'guest',
                username: 'Guest',
                email: '',
                coins: 0,
                rewardPoints: 0,
                role: 'user',
                avatarUrl: null,
                totalBets: 0,
                wonBets: 0,
                lostBets: 0,
                totalStaked: 0,
                totalWon: 0,
                createdAt: new Date(),
                isGuest: true
            };
        }
    },

    async getUserProfile() {
        const result = await fetchAPI('/users/profile');
        return transformUser(result);
    },

    async topUp(amountCoins) {
        // Step 1: Initiate top-up
        const initResult = await fetchAPI('/payments/topup', {
            method: 'POST',
            body: JSON.stringify({ amount: amountCoins })
        });

        // Step 2: Simulate payment verification (in real app, this would be after actual payment)
        const verifyResult = await fetchAPI('/payments/verify', {
            method: 'POST',
            body: JSON.stringify({ transactionId: initResult.transactionId })
        });

        return { user: transformUser(verifyResult.user), transaction: initResult };
    },

    async getHistory() {
        const result = await fetchAPI('/payments/history');
        return result.map(txn => ({
            id: txn.id,
            userId: txn.user_id,
            type: txn.type,
            amount: txn.amount,
            status: txn.status,
            description: txn.description,
            createdAt: txn.created_at
        }));
    },

    async getBetEntries() {
        try {
            const result = await fetchAPI('/bets');
            return result.map(transformBetEntry);
        } catch {
            return [];
        }
    },

    async getUserBets(userId, filter = 'all') {
        try {
            const result = await fetchAPI('/bets');
            let bets = result.map(transformBetEntry);

            // Filter by status (handle uppercase from ProfileView)
            const filterLower = filter.toLowerCase();
            if (filterLower === 'pending') {
                bets = bets.filter(b => b.status === 'PENDING');
            } else if (filterLower === 'won') {
                bets = bets.filter(b => b.status === 'WON');
            } else if (filterLower === 'lost') {
                bets = bets.filter(b => b.status === 'LOST');
            }

            return bets;
        } catch {
            return [];
        }
    },

    async updateUserProfile(userId, updates) {
        try {
            const result = await fetchAPI('/users/profile', {
                method: 'PUT',
                body: JSON.stringify(updates)
            });
            return transformUser(result);
        } catch (error) {
            throw error;
        }
    },

    // ==================== MATCHES ====================

    async getMatches() {
        const result = await fetchAPI('/matches');
        return result.map(transformMatch);
    },

    async getMatch(matchId) {
        const result = await fetchAPI(`/matches/${matchId}`);
        return transformMatch(result);
    },

    async getMatchStatistics(matchId) {
        return fetchAPI(`/matches/${matchId}/stats`);
    },

    // ==================== BETTING ====================

    async placeBet(matchId, side, stakeCoins) {
        const result = await fetchAPI('/bets', {
            method: 'POST',
            body: JSON.stringify({ matchId, side, stakeCoins })
        });
        return {
            user: transformUser(result.user),
            betEntry: transformBetEntry(result.betEntry)
        };
    },

    // ==================== ADMIN ====================

    async createMatch(matchData) {
        const result = await fetchAPI('/admin/matches', {
            method: 'POST',
            body: JSON.stringify(matchData)
        });
        return transformMatch(result);
    },

    async updateMatch(matchId, updates) {
        const result = await fetchAPI(`/admin/matches/${matchId}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
        return transformMatch(result);
    },

    async announceWinner(matchId, winnerSide) {
        const result = await fetchAPI(`/admin/matches/${matchId}/winner`, {
            method: 'POST',
            body: JSON.stringify({ winnerSide })
        });
        return {
            match: transformMatch(result.match),
            settledBets: result.settledBets,
            totalCoinsAwarded: result.totalCoinsAwarded,
            user: await API.getUser()
        };
    },

    // ==================== NOTIFICATIONS ====================

    async getNotifications() {
        try {
            const result = await fetchAPI('/users/notifications');
            return result.map(n => ({
                id: n.id,
                userId: n.user_id,
                type: n.type,
                title: n.title,
                message: n.message,
                read: n.read === 1,
                createdAt: n.created_at
            }));
        } catch {
            return [];
        }
    },

    async markNotificationRead(notificationId) {
        return fetchAPI(`/users/notifications/${notificationId}/read`, { method: 'PUT' });
    },

    async markAllNotificationsRead() {
        return fetchAPI('/users/notifications/read-all', { method: 'PUT' });
    },

    // ==================== ADMIN DASHBOARD ====================

    async getAdminStats() {
        return fetchAPI('/admin/stats');
    },

    async getAdminUsers(params = {}) {
        const query = new URLSearchParams(params).toString();
        const result = await fetchAPI(`/admin/users${query ? `?${query}` : ''}`);
        return {
            users: result.users.map(u => ({
                ...transformUser(u),
                phone: u.phone,
                bank: u.bank,
                bankAccountNumber: u.bank_account_number,
                bankAccountName: u.bank_account_name
            })),
            total: result.total
        };
    },

    async getAdminUser(userId) {
        const result = await fetchAPI(`/admin/users/${userId}`);
        return {
            user: {
                ...transformUser(result.user),
                phone: result.user.phone,
                bank: result.user.bank,
                bankAccountNumber: result.user.bank_account_number,
                bankAccountName: result.user.bank_account_name,
                referralCode: result.user.referral_code,
                referredBy: result.user.referred_by,
                howDidYouHear: result.user.how_did_you_hear
            },
            recentBets: result.recentBets.map(transformBetEntry),
            recentTransactions: result.recentTransactions.map(txn => ({
                id: txn.id,
                type: txn.type,
                amount: txn.amount,
                status: txn.status,
                description: txn.description,
                createdAt: txn.created_at
            }))
        };
    },

    async adjustUserCoins(userId, amount, reason) {
        return fetchAPI(`/admin/users/${userId}/coins`, {
            method: 'POST',
            body: JSON.stringify({ amount, reason })
        });
    },

    async banUser(userId, banned, reason) {
        return fetchAPI(`/admin/users/${userId}/ban`, {
            method: 'POST',
            body: JSON.stringify({ banned, reason })
        });
    },

    async getAdminDeposits(params = {}) {
        const query = new URLSearchParams(params).toString();
        const result = await fetchAPI(`/admin/deposits${query ? `?${query}` : ''}`);
        return {
            deposits: result.deposits.map(d => ({
                id: d.id,
                userId: d.user_id,
                username: d.username,
                phone: d.phone,
                bank: d.bank,
                bankAccountNumber: d.bank_account_number,
                bankAccountName: d.bank_account_name,
                amount: d.amount,
                status: d.status,
                description: d.description,
                paymentRef: d.payment_ref,
                createdAt: d.created_at,
                processedAt: d.processed_at
            })),
            total: result.total
        };
    },

    async approveDeposit(depositId) {
        return fetchAPI(`/admin/deposits/${depositId}/approve`, { method: 'POST' });
    },

    async getAdminWithdrawals(params = {}) {
        const query = new URLSearchParams(params).toString();
        const result = await fetchAPI(`/admin/withdrawals${query ? `?${query}` : ''}`);
        return {
            withdrawals: result.withdrawals.map(w => ({
                id: w.id,
                userId: w.user_id,
                username: w.username,
                phone: w.phone,
                currentCoins: w.current_coins,
                amount: w.amount,
                bank: w.bank,
                bankAccountNumber: w.bank_account_number,
                bankAccountName: w.bank_account_name,
                status: w.status,
                adminNote: w.admin_note,
                createdAt: w.created_at,
                processedAt: w.processed_at
            })),
            total: result.total
        };
    },

    async approveWithdrawal(withdrawalId, note) {
        return fetchAPI(`/admin/withdrawals/${withdrawalId}/approve`, {
            method: 'POST',
            body: JSON.stringify({ note })
        });
    },

    async rejectWithdrawal(withdrawalId, note) {
        return fetchAPI(`/admin/withdrawals/${withdrawalId}/reject`, {
            method: 'POST',
            body: JSON.stringify({ note })
        });
    },

    async getAdminBets(params = {}) {
        const query = new URLSearchParams(params).toString();
        const result = await fetchAPI(`/admin/bets${query ? `?${query}` : ''}`);
        return {
            bets: result.bets.map(b => ({
                ...transformBetEntry(b),
                username: b.username,
                phone: b.phone,
                player1Name: b.player1_name,
                player2Name: b.player2_name,
                tournament: b.tournament
            })),
            total: result.total
        };
    },

    // ==================== USER WITHDRAWALS ====================

    async createWithdrawal(amount) {
        const result = await fetchAPI('/payments/withdraw', {
            method: 'POST',
            body: JSON.stringify({ amount })
        });
        return {
            success: result.success,
            withdrawalId: result.withdrawalId,
            user: transformUser(result.user)
        };
    },

    async getUserWithdrawals() {
        const result = await fetchAPI('/payments/withdrawals');
        return result.map(w => ({
            id: w.id,
            amount: w.amount,
            bank: w.bank,
            bankAccountNumber: w.bank_account_number,
            bankAccountName: w.bank_account_name,
            status: w.status,
            adminNote: w.admin_note,
            createdAt: w.created_at,
            processedAt: w.processed_at
        }));
    },

    // ==================== ADMIN ANALYTICS ====================

    async getAdminAnalytics(params = {}) {
        const query = new URLSearchParams(params).toString();
        return fetchAPI(`/admin/analytics${query ? `?${query}` : ''}`);
    },

    async exportAdminReport(type, startDate, endDate) {
        const params = { type };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        const query = new URLSearchParams(params).toString();
        return fetchAPI(`/admin/export?${query}`);
    }
};

export default API;

