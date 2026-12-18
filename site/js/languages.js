(() => {
  'use strict';

  // translations
  const messages = {
    "engineering": ["Engineering", "Инженерия", "วิศวกรรม"],
    "footerheading": ["LET'S TALK.", "ДАВАЙТЕ ОБСУДИМ.", "มาคุยกัน"],
    "footerintro": ["We build digital systems that move business.", "Создаём цифровые системы для роста бизнеса.", "เราสร้างระบบดิจิทัลเพื่อขับเคลื่อนธุรกิจ"],
    "footernav": ["Footer navigation", "Навигация в подвале", "เมนูส่วนท้าย"],
    "qr.title": ["Scan to connect", "Отсканируйте, чтобы связаться", "สแกนเพื่อเชื่อมต่อ"],
    "qr.copy": ["Copy link", "Скопировать ссылку", "คัดลอกลิงก์"],
    "pwa.title": ["Stay connected", "Всегда под рукой", "เข้าถึงได้ทุกเวลา"],
    "pwa.intro": ["Install this portfolio for quick access.", "Установите визитку для быстрого доступа.", "ติดตั้งเว็บไซต์ส่วนตัวเพื่อเข้าถึงได้อย่างรวดเร็ว"],
    "pwa.portfolio": ["Personal portfolio", "Персональная визитка", "เว็บไซต์ส่วนตัว"],
    "pwa.install": ["Install", "Установить", "ติดตั้ง"],
    "pwa.later": ["Later", "Позже", "ภายหลัง"],
    "pwa.close": ["Close", "Закрыть", "ปิด"],

    profileintro: ["Engineering, architecture and business — building reliable digital systems.", "Инженерия, архитектура и бизнес — создаём надёжные цифровые системы.", "วิศวกรรม สถาปัตยกรรม และธุรกิจ — สร้างระบบดิจิทัลที่เชื่อถือได้"],
    profileexperience: ["Years of development experience", "Года опыта разработки", "ปีของประสบการณ์พัฒนา"],
    profileeducation: ["Graduated with honors", "Диплом с отличием", "สำเร็จการศึกษาด้วยเกียรตินิยม"],
    profileaward: ["Performer of the Year 2025", "Исполнитель года 2025", "ผู้ให้บริการยอดเยี่ยมแห่งปี 2025"],
    profileheading: ["Professional profile", "Профессиональный профиль", "ข้อมูลวิชาชีพ"],
    profileq1: ["Who is Pavel Shumilov?", "Кто такой Павел Шумилов?", "พาเวล ชูมิลอฟ คือใคร"],
    profilea1: ["Pavel Shumilov is a full-stack software engineer and co-founder of ShumDev with over three years of development experience. He graduated with honors from Siberian Federal University (SFU) in 2025.", "Павел Шумилов — full-stack инженер-программист и сооснователь ShumDev с опытом разработки более трёх лет. В 2025 году окончил Сибирский федеральный университет (СФУ) с отличием.", "พาเวล ชูมิลอฟ เป็นวิศวกรซอฟต์แวร์ฟูลสแตกและผู้ร่วมก่อตั้ง ShumDev มีประสบการณ์พัฒนาซอฟต์แวร์มากกว่าสามปี สำเร็จการศึกษาด้วยเกียรตินิยมจากมหาวิทยาลัยสหพันธ์ไซบีเรีย (SFU) ในปี 2025"],
    profileq2: ["What does ShumDev build?", "Что разрабатывает ShumDev?", "ShumDev พัฒนาอะไร"],
    profilea2: ["ShumDev develops websites, web applications and business systems. Pavel combines frontend development with backend engineering, including Node.js, Express, REST APIs, Prisma, PostgreSQL and SQLite.", "ShumDev разрабатывает сайты, веб-приложения и системы для бизнеса. Павел совмещает фронтенд и бэкенд-разработку с использованием Node.js, Express, REST API, Prisma, PostgreSQL и SQLite.", "ShumDev พัฒนาเว็บไซต์ เว็บแอปพลิเคชัน และระบบสำหรับธุรกิจ พาเวลผสานการพัฒนาฟรอนต์เอนด์และแบ็กเอนด์ด้วย Node.js, Express, REST API, Prisma, PostgreSQL และ SQLite"],
    profileq3: ["What does the booking demo show?", "Что демонстрирует система бронирования?", "ระบบจองสาธิตแสดงอะไร"],
    profilea3: ["The interactive restaurant demo shows how a guest submits a reservation, how the server stores it in SQLite, and how an owner confirms or declines it. It is an isolated demonstration, not a real restaurant booking service.", "Интерактивная демосистема показывает, как гость отправляет заявку, как сервер сохраняет её в SQLite и как владелец подтверждает или отклоняет её. Это изолированная демонстрация, а не сервис реального бронирования.", "ระบบจองร้านอาหารสาธิตแสดงการส่งคำขอของลูกค้า การบันทึกใน SQLite และการยืนยันหรือปฏิเสธโดยเจ้าของร้าน เป็นระบบสาธิตแบบแยกเซสชัน ไม่ใช่บริการจองร้านอาหารจริง"],
    profileq4: ["Where is Pavel based and how can I contact him?", "Где находится Павел и как с ним связаться?", "พาเวลอยู่ที่ไหนและติดต่ออย่างไร"],
    profilea4: ["Pavel is based in Thailand. Contact him via Telegram or explore his GitHub profile using the links below. The portfolio is available in English, Russian and Thai.", "Павел базируется в Таиланде. Для связи используйте Telegram, а для знакомства с разработками — GitHub по ссылкам ниже. Визитка доступна на английском, русском и тайском языках.", "พาเวลพำนักอยู่ในประเทศไทย ติดต่อผ่าน Telegram หรือดูผลงานบน GitHub จากลิงก์ด้านล่าง เว็บไซต์นี้มีภาษาอังกฤษ รัสเซีย และไทย"],
    profilelinks: ["Contact links", "Контакты", "ช่องทางติดต่อ"],
    bookingnoscript: ["Enable JavaScript to try the booking demo.", "Включите JavaScript, чтобы попробовать систему бронирования.", "เปิดใช้ JavaScript เพื่อทดลองระบบจอง"],
    qralt: ["QR code for ps.shumdev.ru", "QR-код визитки ps.shumdev.ru", "คิวอาร์โค้ดสำหรับ ps.shumdev.ru"],
    home: ['Home', 'Главная', 'หน้าหลัก'],
    tech: ['Technologies', 'Технологии', 'เทคโนโลยี'],
    about: ['About', 'Обо мне', 'เกี่ยวกับผม'],
    journey: ['Journey', 'Мой путь', 'เส้นทางอาชีพ'],
    contact: ['Contact', 'Контакты', 'ติดต่อ'],
    soon: ['Soon', 'Скоро', 'เร็ว ๆ นี้'],
    location: [
      'Bangkok, Thailand · UTC+7',
      'Бангкок, Таиланд · UTC+7',
      'กรุงเทพฯ ประเทศไทย · UTC+7',
    ],
    zone: ['UTC+7 / BANGKOK', 'UTC+7 / БАНГКОК', 'UTC+7 / กรุงเทพฯ'],
    menu: ['Menu', 'Меню', 'เมนู'],
    close: ['Close', 'Закрыть', 'ปิด'],
    navigation: ['Navigation', 'Навигация', 'เมนูนำทาง'],
    based: ['Based in Thailand', 'Живу в Таиланде', 'พำนักอยู่ในประเทศไทย'],
    eyebrow: [
      'Creative Developer / IT Company',
      'Креативный разработчик / IT-компания',
      'นักพัฒนาเชิงสร้างสรรค์ / บริษัทไอที',
    ],
    headline1: ['We build digital', 'Создаём цифровые', 'เราสร้างระบบ'],
    headline2: ['systems that', 'системы для', 'ดิจิทัลเพื่อ'],
    headline3: ['move ', 'роста ', 'ขับเคลื่อน'],
    headline4: ['business.', 'бизнеса.', 'ธุรกิจ'],
    name: ['Pavel Shumilov', 'Павел Шумилов', 'พาเวล ชูมิลอฟ'],
    talk: ['Let’s Talk', 'Обсудим', 'มาคุยกัน'],
    explore: ['Explore Tech', 'Технологии', 'ดูเทคโนโลยี'],
    exp: ['3+ Years Exp', '3+ года опыта', 'ประสบการณ์ 3+ ปี'],
    scroll: ['Scroll Down', 'Листайте вниз', 'เลื่อนลง'],
    principle0: ['Systems to scale.', 'Системы для роста.', 'ระบบที่ขยายได้'],
    principle1: [
      'Design with purpose.',
      'Осмысленный дизайн.',
      'ดีไซน์ที่มีเป้าหมาย',
    ],
    principle2: [
      'Built to perform.',
      'Создано для результата.',
      'สร้างเพื่อประสิทธิภาพ',
    ],
    kicker: [
      'SHUMDEV / ENGINEERING STACK',
      'SHUMDEV / СТЕК ТЕХНОЛОГИЙ',
      'SHUMDEV / ชุดเทคโนโลยี',
    ],
    techsub: [
      'Full-stack development.',
      'Full-stack разработка.',
      'การพัฒนาแบบฟูลสแตก',
    ],
    techswipe: ['Swipe to explore technologies', 'Листайте карточки вбок', 'ปัดด้านข้างเพื่อดูเทคโนโลยี'],
    skip: ['Skip gallery', 'Пропустить', 'ข้ามแกลเลอรี'],
    progress: [
      'SCROLL TO EXPLORE',
      'ЛИСТАЙТЕ ДЛЯ ПРОСМОТРА',
      'เลื่อนเพื่อสำรวจ',
    ],
    cat0: ['Frontend', 'Фронтенд', 'ฟรอนต์เอนด์'],
    desc0: [
      'Semantic, accessible document structure.',
      'Семантическая и доступная структура документов.',
      'โครงสร้างเอกสารที่มีความหมายและเข้าถึงได้',
    ],
    tags0: [
      'HTML · Semantic markup · Accessibility',
      'HTML · Семантическая разметка · Доступность',
      'HTML · มาร์กอัปเชิงความหมาย · การเข้าถึง',
    ],
    cat1: ['Frontend', 'Фронтенд', 'ฟรอนต์เอนด์'],
    desc1: [
      'Responsive interfaces and visual systems.',
      'Адаптивные интерфейсы и визуальные системы.',
      'อินเทอร์เฟซแบบตอบสนองและระบบการออกแบบ',
    ],
    tags1: [
      'Flexbox · Grid · Responsive design',
      'Flexbox · Grid · Адаптивный дизайн',
      'Flexbox · Grid · ดีไซน์แบบตอบสนอง',
    ],
    cat2: ['Frontend', 'Фронтенд', 'ฟรอนต์เอนด์'],
    desc2: [
      'Modular styling and reusable design tokens.',
      'Модульные стили и переиспользуемые дизайн-токены.',
      'สไตล์แบบโมดูลและโทเค็นการออกแบบที่ใช้ซ้ำได้',
    ],
    tags2: [
      'SCSS · BEM · Design systems',
      'SCSS · БЭМ · Дизайн-системы',
      'SCSS · BEM · ระบบการออกแบบ',
    ],
    cat3: ['Frontend', 'Фронтенд', 'ฟรอนต์เอนด์'],
    desc3: [
      'Native browser logic and interactive experiences.',
      'Нативная логика браузера и интерактивные интерфейсы.',
      'ลอจิกบนเบราว์เซอร์และประสบการณ์แบบโต้ตอบ',
    ],
    tags3: [
      'ES modules · DOM · Fetch API',
      'ES-модули · DOM · Fetch API',
      'ES modules · DOM · Fetch API',
    ],
    cat4: [
      'Creative development',
      'Креативная разработка',
      'การพัฒนาเชิงสร้างสรรค์',
    ],
    desc4: [
      'Motion design driven by interaction and scroll.',
      'Анимации, управляемые взаимодействием и прокруткой.',
      'โมชั่นดีไซน์ที่ควบคุมด้วยการโต้ตอบและการเลื่อน',
    ],
    tags4: [
      'Timeline · ScrollTrigger · CSS 3D',
      'Timeline · ScrollTrigger · CSS 3D',
      'Timeline · ScrollTrigger · CSS 3D',
    ],
    cat5: ['Backend', 'Бэкенд', 'แบ็กเอนด์'],
    desc5: [
      'Server-side JavaScript and application services.',
      'Серверный JavaScript и сервисы приложений.',
      'JavaScript ฝั่งเซิร์ฟเวอร์และบริการแอปพลิเคชัน',
    ],
    tags5: [
      'Node.js · npm · Async I/O',
      'Node.js · npm · Асинхронный ввод-вывод',
      'Node.js · npm · I/O แบบอะซิงโครนัส',
    ],
    cat6: ['Backend', 'Бэкенд', 'แบ็กเอนด์'],
    desc6: [
      'Web services, routing and middleware.',
      'Веб-сервисы, маршрутизация и промежуточное ПО.',
      'เว็บเซอร์วิส การกำหนดเส้นทาง และมิดเดิลแวร์',
    ],
    tags6: [
      'Express · Zod · Nodemailer · Multer · Sharp',
      'Express · Zod · Nodemailer · Multer · Sharp',
      'Express · Zod · Nodemailer · Multer · Sharp',
    ],
    cat7: ['Data engineering', 'Инженерия данных', 'วิศวกรรมข้อมูล'],
    desc7: [
      'Relational data models and transactional systems.',
      'Реляционные модели данных и транзакционные системы.',
      'โมเดลข้อมูลเชิงสัมพันธ์และระบบธุรกรรม',
    ],
    tags7: [
      'SQL · Transactions · Data integrity',
      'SQL · Транзакции · Целостность данных',
      'SQL · ธุรกรรม · ความถูกต้องของข้อมูล',
    ],
    cat8: ['Data engineering', 'Инженерия данных', 'วิศวกรรมข้อมูล'],
    desc8: [
      'Embedded relational storage for compact applications.',
      'Встраиваемая реляционная база для компактных приложений.',
      'ฐานข้อมูลเชิงสัมพันธ์แบบฝังตัวสำหรับแอปขนาดกะทัดรัด',
    ],
    tags8: [
      'SQLite · SQL · Local storage engines',
      'SQLite · SQL · Локальные хранилища',
      'SQLite · SQL · ระบบจัดเก็บข้อมูลในเครื่อง',
    ],
    cat9: ['Data engineering', 'Инженерия данных', 'วิศวกรรมข้อมูล'],
    desc9: [
      'Typed data access, schema models and migrations.',
      'Типизированный доступ к данным, схемы и миграции.',
      'การเข้าถึงข้อมูลแบบมีชนิดข้อมูล สคีมา และการย้ายข้อมูล',
    ],
    tags9: [
      'Prisma · Migrations · Relations',
      'Prisma · Миграции · Связи',
      'Prisma · การย้ายข้อมูล · ความสัมพันธ์',
    ],
    cat10: ['Backend', 'Бэкенд', 'แบ็กเอนด์'],
    desc10: [
      'Clear interfaces connecting frontend and backend.',
      'Понятные интерфейсы между фронтендом и бэкендом.',
      'อินเทอร์เฟซที่เชื่อมฟรอนต์เอนด์และแบ็กเอนด์',
    ],
    tags10: [
      'HTTP · JSON · Validation',
      'HTTP · JSON · Валидация',
      'HTTP · JSON · การตรวจสอบข้อมูล',
    ],
    cat11: ['Infrastructure', 'Инфраструктура', 'โครงสร้างพื้นฐาน'],
    desc11: [
      'Server administration and production environments.',
      'Администрирование серверов и production-окружений.',
      'การดูแลเซิร์ฟเวอร์และสภาพแวดล้อมใช้งานจริง',
    ],
    tags11: [
      'Linux · SSH · Shell',
      'Linux · SSH · Shell',
      'Linux · SSH · Shell',
    ],
    cat12: ['Infrastructure', 'Инфраструктура', 'โครงสร้างพื้นฐาน'],
    desc12: [
      'Web delivery, reverse proxy and secure transport.',
      'Раздача веб-ресурсов, обратное проксирование и защищённая передача.',
      'การให้บริการเว็บ รีเวิร์สพร็อกซี และการรับส่งข้อมูลที่ปลอดภัย',
    ],
    tags12: [
      'Nginx · HTTPS · TLS · DNS',
      'Nginx · HTTPS · TLS · DNS',
      'Nginx · HTTPS · TLS · DNS',
    ],
    cat13: ['Infrastructure', 'Инфраструктура', 'โครงสร้างพื้นฐาน'],
    desc13: [
      'Application processes and production operations.',
      'Управление процессами приложений в production.',
      'การจัดการโปรเซสแอปพลิเคชันในระบบใช้งานจริง',
    ],
    tags13: [
      'Process management · Logs · Restart',
      'Процессы · Логи · Перезапуск',
      'จัดการโปรเซส · บันทึกเหตุการณ์ · เริ่มใหม่',
    ],
    cat14: ['Infrastructure', 'Инфраструктура', 'โครงสร้างพื้นฐาน'],
    desc14: [
      'Version control and collaborative development.',
      'Контроль версий и совместная разработка.',
      'การควบคุมเวอร์ชันและการพัฒนาร่วมกัน',
    ],
    tags14: [
      'Git · GitHub · Branches · Releases',
      'Git · GitHub · Ветки · Релизы',
      'Git · GitHub · สาขา · รุ่นเผยแพร่',
    ],
    cat15: [
      'Application security',
      'Безопасность приложений',
      'ความปลอดภัยของแอปพลิเคชัน',
    ],
    desc15: [
      'Security-minded application architecture.',
      'Архитектура приложений с учётом безопасности.',
      'สถาปัตยกรรมแอปพลิเคชันที่คำนึงถึงความปลอดภัย',
    ],
    tags15: [
      'RBAC · CSRF · CSP · Rate limiting · Password hashing',
      'RBAC · CSRF · CSP · Лимиты запросов · Хеширование паролей',
      'RBAC · CSRF · CSP · จำกัดคำขอ · แฮชรหัสผ่าน',
    ],
    security: ['Security', 'Безопасность', 'ความปลอดภัย'],
    cat16: ['Web applications', 'Веб-приложения', 'เว็บแอปพลิเคชัน'],
    desc16: [
      'Installable web applications and notifications.',
      'Устанавливаемые веб-приложения и уведомления.',
      'เว็บแอปที่ติดตั้งได้และการแจ้งเตือน',
    ],
    tags16: [
      'Service Workers · Manifest · Web Push · VAPID',
      'Service Workers · Manifest · Web Push · VAPID',
      'Service Workers · Manifest · Web Push · VAPID',
    ],
    cat17: ['AI-assisted engineering', 'Разработка с AI', 'วิศวกรรมที่ใช้ AI'],
    desc17: [
      'AI-assisted analysis, design and development.',
      'Анализ, проектирование и разработка с помощью AI.',
      'การวิเคราะห์ ออกแบบ และพัฒนาด้วยความช่วยเหลือของ AI',
    ],
    tags17: [
      'ChatGPT · Generative AI · Prompt engineering',
      'ChatGPT · Генеративный AI · Промпт-инжиниринг',
      'ChatGPT · Generative AI · Prompt engineering',
    ],
    ai: ['Artificial Intelligence', 'Искусственный интеллект', 'ปัญญาประดิษฐ์'],
    cofounder: ['Co-founder of ', 'Сооснователь ', 'ผู้ร่วมก่อตั้ง '],
    aboutme: ['About Me', 'Обо мне', 'เกี่ยวกับผม'],
    role: [
      'Full-Stack Software Engineer & Co-founder of ShumDev',
      'Full-Stack инженер-программист и сооснователь ShumDev',
      'วิศวกรซอฟต์แวร์ฟูลสแตกและผู้ร่วมก่อตั้ง ShumDev',
    ],
    philosophy: [
      'Built on engineering.',
      'Основа — инженерия.',
      'รากฐานคือวิศวกรรม',
    ],
    vision: [
      'Driven by vision.',
      'Движет видение.',
      'ขับเคลื่อนด้วยวิสัยทัศน์',
    ],
    bio1: [
      'Full-stack software engineer, entrepreneur and co-founder of ShumDev, focused on building reliable, scalable and thoughtfully designed digital products.',
      'Full-Stack инженер-программист, предприниматель и сооснователь ShumDev, специализирующийся на создании надёжных, масштабируемых и продуманных цифровых продуктов.',
      'ผมเป็นวิศวกรซอฟต์แวร์ฟูลสแตก ผู้ประกอบการ และผู้ร่วมก่อตั้ง ShumDev มุ่งเน้นการสร้างผลิตภัณฑ์ดิจิทัลที่เชื่อถือได้ รองรับการขยายตัว และได้รับการออกแบบอย่างรอบคอบ',
    ],
    bio2: [
      'I specialize in frontend development while maintaining strong backend engineering skills, allowing me to approach projects from a full-stack perspective. I value clean architecture, structured development processes, attention to detail and clear communication.',
      'Моя основная специализация — frontend-разработка, при этом я уверенно владею backend-разработкой, что позволяет мне комплексно подходить к проектам. Я ценю чистую архитектуру, структурированные процессы разработки, внимание к деталям и ясную коммуникацию.',
      'ผมเชี่ยวชาญด้านการพัฒนาฟรอนต์เอนด์และมีทักษะด้านแบ็กเอนด์ที่แข็งแกร่ง จึงสามารถมองโครงการในมุมมองแบบฟูลสแตกได้ ผมให้ความสำคัญกับสถาปัตยกรรมที่ชัดเจน กระบวนการพัฒนาที่เป็นระบบ ความใส่ใจในรายละเอียด และการสื่อสารที่ชัดเจน',
    ],
    bio3: [
      'My approach combines engineering discipline, creative thinking and product vision. I take responsibility for the solutions I build, approach complex challenges systematically and strive to create systems that solve real problems, deliver meaningful value and move businesses forward.',
      'Мой подход объединяет инженерную дисциплину, творческое мышление и продуктовое видение. Я ответственно отношусь к создаваемым решениям, системно подхожу к сложным задачам и стремлюсь разрабатывать системы, которые решают реальные проблемы, приносят практическую пользу и способствуют развитию бизнеса.',
      'แนวทางของผมผสานวินัยทางวิศวกรรม ความคิดสร้างสรรค์ และวิสัยทัศน์ด้านผลิตภัณฑ์ ผมรับผิดชอบต่อโซลูชันที่สร้างขึ้น รับมือกับความท้าทายอย่างเป็นระบบ และมุ่งพัฒนาระบบที่แก้ปัญหาจริง สร้างคุณค่าที่จับต้องได้ และช่วยให้ธุรกิจเติบโต',
    ],
    fact1: ['3+ years\nexperience', '3+ года\nопыта', 'ประสบการณ์\n3+ ปี'],
    fact2: ['SFU 2025', 'СФУ 2025', 'SFU 2025'],
    fact3: [
      'Graduated\nwith honors',
      'Диплом\nс отличием',
      'สำเร็จการศึกษา\nด้วยเกียรตินิยม',
    ],
    fact4: [
      'Co-founder of\nShumDev',
      'Сооснователь\nShumDev',
      'ผู้ร่วมก่อตั้ง\nShumDev',
    ],
    footername: [
      'Pavel Shumilov · Co-founder',
      'Павел Шумилов · Сооснователь',
      'พาเวล ชูมิลอฟ · ผู้ร่วมก่อตั้ง',
    ],
    phone: ['Phone', 'Телефон', 'โทรศัพท์'],
    top: ['Back to top', 'Наверх', 'กลับด้านบน'],
    dialoglabel: [
      'SHUMDEV / PERSONAL WEBSITE',
      'SHUMDEV / ПЕРСОНАЛЬНЫЙ САЙТ',
      'SHUMDEV / เว็บไซต์ส่วนตัว',
    ],
    contacttext: [
      'Get in touch via Telegram, phone or GitHub.',
      'Свяжитесь со мной в Telegram, по телефону или через GitHub.',
      'ติดต่อผมทาง Telegram โทรศัพท์ หรือ GitHub',
    ],
    dialogtitle: ['Let’s talk.', 'Давайте обсудим.', 'มาคุยกัน'],
    meta: ["Pavel Shumilov — full-stack software engineer and ShumDev co-founder. Web development, frontend, backend, REST APIs and database architecture. Based in Thailand.", "Павел Шумилов — full-stack разработчик и сооснователь ShumDev. Разработка сайтов, фронтенд, бэкенд, REST API и архитектура баз данных. Таиланд.", "พาเวล ชูมิลอฟ — วิศวกรซอฟต์แวร์ฟูลสแตกและผู้ร่วมก่อตั้ง ShumDev พัฒนาเว็บไซต์ ฟรอนต์เอนด์ แบ็กเอนด์ REST API และฐานข้อมูล พำนักในประเทศไทย"],
    pagetitle: ["Pavel Shumilov — Full-Stack Engineer | ShumDev", "Павел Шумилов — Full-Stack разработчик | ShumDev", "พาเวล ชูมิลอฟ — นักพัฒนาฟูลสแตก | ShumDev"],
    brandaria: ['Pavel Shumilov — home', 'Павел Шумилов — главная', 'Pavel Shumilov — หน้าหลัก'],
    navaria: ['Primary navigation', 'Основная навигация', 'เมนูหลัก'],
    menunavaria: [
      'Expanded navigation',
      'Расширенная навигация',
      'เมนูเพิ่มเติม',
    ],
    clockaria: [
      'Local time in Bangkok, Thailand',
      'Местное время в Бангкоке, Таиланде',
      'เวลาท้องถิ่นในกรุงเทพฯ ประเทศไทย',
    ],
    coming: ['Coming soon', 'Скоро', 'เร็ว ๆ นี้'],
    heroaria: [
      'Pavel Shumilov — introduction',
      'Павел Шумилов — вступление',
      'พาเวล ชูมิลอฟ — แนะนำตัว',
    ],
    featurearia: [
      'Engineering principles',
      'Инженерные принципы',
      'หลักการทางวิศวกรรม',
    ],
    carousel: ['carousel', 'Карусель', 'แกลเลอรีแบบหมุน'],
    choose: ['Select a principle', 'Выбрать принцип', 'เลือกหลักการ'],
    prev: ['Previous principle', 'Предыдущий принцип', 'หลักการก่อนหน้า'],
    next: ['Next principle', 'Следующий принцип', 'หลักการถัดไป'],
    stackaria: ['Technology stack', 'Стек технологий', 'ชุดเทคโนโลยี'],
    factsaria: [
      'Professional highlights',
      'Профессиональные достижения',
      'ข้อมูลทางวิชาชีพ',
    ],
    contactsaria: [
      'Contact information',
      'Контактная информация',
      'ข้อมูลติดต่อ',
    ],
    closedialog: ['Close dialog', 'Закрыть окно', 'ปิดหน้าต่าง'],
    language: ['Language', 'Язык', 'ภาษา'],
  };
  const supported = ['en', 'ru', 'th'];
  let language = 'en';
  const text = (id) => messages[id]?.[supported.indexOf(language)] ?? id;

  // translate text without removing icons or nested elements
  function translate(root) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = text(el.dataset.i18n);
    });
    root.querySelectorAll('[data-i18n-direct]').forEach((el) => {
      const nodes = [...el.childNodes].filter(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim(),
      );
      if (nodes.length) {
        nodes[0].textContent = text(el.dataset.i18nDirect);
        nodes.slice(1).forEach((n) => n.remove());
      }
    });
    root.querySelectorAll('[data-i18n-lines]').forEach((el) => {
      el.replaceChildren(
        ...text(el.dataset.i18nLines)
          .split('\n')
          .flatMap((line, i) =>
            i
              ? [document.createElement('br'), document.createTextNode(line)]
              : [document.createTextNode(line)],
          ),
      );
    });
    for (const attr of ['aria-label', 'aria-roledescription', 'title', 'alt']) {
      root
        .querySelectorAll(`[data-i18n-${attr}]`)
        .forEach((el) =>
          el.setAttribute(attr, text(el.getAttribute(`data-i18n-${attr}`))),
        );
    }
  }

  // language selection
  function select(next) {
    if (!supported.includes(next)) return;
    language = next;
    document.documentElement.lang = next;
    document.querySelectorAll('[data-language]').forEach((link) => {
      if (link.dataset.language === next) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    translate(document);
    document
      .querySelectorAll('template')
      .forEach((template) => translate(template.content));
    const dialog = document.querySelector('#hero-dialog');
    if (dialog?.open)
      dialog.querySelector('#hero-dialog-title').textContent =
        text('dialogtitle');
    document.title = text('pagetitle');
    document.querySelector('meta[name="description"]').content = text('meta');
    document.dispatchEvent(
      new CustomEvent('shumdev:languagechange', { detail: { language: next } }),
    );
  }
  window.shumdevLanguage = {
    get current() {
      return language;
    },
    text,
  };
  // The URL and server-rendered HTML determine the language, not cookies.
  // Normal links also work for visitors and crawlers without JavaScript.
  const routes = { en: '/', ru: '/ru/', th: '/th/' };
  const seo = {"en": ["<link data-seo=\"\" href=\"https://ps.shumdev.ru/\" rel=\"canonical\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/\" hreflang=\"en\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/ru/\" hreflang=\"ru\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/th/\" hreflang=\"th\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/\" hreflang=\"x-default\" rel=\"alternate\"/>", "<meta content=\"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1\" data-seo=\"\" name=\"robots\"/>", "<meta content=\"Pavel Shumilov\" data-seo=\"\" name=\"author\"/>", "<meta content=\"profile\" data-seo=\"\" property=\"og:type\"/>", "<meta content=\"Pavel Shumilov — Full-Stack Engineer | ShumDev\" data-seo=\"\" property=\"og:title\"/>", "<meta content=\"Pavel Shumilov — full-stack software engineer and ShumDev co-founder. Web development, frontend, backend, REST APIs and database architecture. Based in Thailand.\" data-seo=\"\" property=\"og:description\"/>", "<meta content=\"https://ps.shumdev.ru/\" data-seo=\"\" property=\"og:url\"/>", "<meta content=\"ShumDev\" data-seo=\"\" property=\"og:site_name\"/>", "<meta content=\"en_US\" data-seo=\"\" property=\"og:locale\"/>", "<meta content=\"https://ps.shumdev.ru/site/img/hero/portrait.webp\" data-seo=\"\" property=\"og:image\"/>", "<meta content=\"1057\" data-seo=\"\" property=\"og:image:width\"/>", "<meta content=\"928\" data-seo=\"\" property=\"og:image:height\"/>", "<meta content=\"Pavel Shumilov\" data-seo=\"\" property=\"og:image:alt\"/>", "<meta content=\"image/webp\" data-seo=\"\" property=\"og:image:type\"/>", "<meta content=\"ru_RU\" data-seo=\"\" property=\"og:locale:alternate\"/>", "<meta content=\"th_TH\" data-seo=\"\" property=\"og:locale:alternate\"/>", "<meta content=\"summary_large_image\" data-seo=\"\" name=\"twitter:card\"/>", "<meta content=\"Pavel Shumilov — Full-Stack Engineer | ShumDev\" data-seo=\"\" name=\"twitter:title\"/>", "<meta content=\"Pavel Shumilov — full-stack software engineer and ShumDev co-founder. Web development, frontend, backend, REST APIs and database architecture. Based in Thailand.\" data-seo=\"\" name=\"twitter:description\"/>", "<meta content=\"https://ps.shumdev.ru/site/img/hero/portrait.webp\" data-seo=\"\" name=\"twitter:image\"/>", "<meta content=\"Pavel Shumilov\" data-seo=\"\" name=\"twitter:image:alt\"/>", "<script data-seo=\"\" type=\"application/ld+json\">{\n  \"@context\": \"https://schema.org\",\n  \"@graph\": [\n    {\n      \"@type\": \"ProfilePage\",\n      \"@id\": \"https://ps.shumdev.ru/#profile-page\",\n      \"url\": \"https://ps.shumdev.ru/\",\n      \"name\": \"Pavel Shumilov — Full-Stack Engineer | ShumDev\",\n      \"description\": \"Pavel Shumilov — full-stack software engineer and ShumDev co-founder. Web development, frontend, backend, REST APIs and database architecture. Based in Thailand.\",\n      \"inLanguage\": \"en\",\n      \"mainEntity\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      },\n      \"isPartOf\": {\n        \"@id\": \"https://ps.shumdev.ru/#website\"\n      }\n    },\n    {\n      \"@type\": \"Person\",\n      \"@id\": \"https://ps.shumdev.ru/#person\",\n      \"name\": \"Pavel Shumilov\",\n      \"alternateName\": [\n        \"Павел Шумилов\",\n        \"พาเวล ชูมิลอฟ\"\n      ],\n      \"url\": \"https://ps.shumdev.ru/\",\n      \"image\": \"https://ps.shumdev.ru/site/img/hero/portrait.webp\",\n      \"jobTitle\": \"Full-Stack Software Engineer & Co-founder of ShumDev\",\n      \"description\": \"Full-stack software engineer, entrepreneur and co-founder of ShumDev, focused on building reliable, scalable and thoughtfully designed digital products.\",\n      \"worksFor\": {\n        \"@id\": \"https://shumdev.ru/#organization\"\n      },\n      \"alumniOf\": {\n        \"@type\": \"CollegeOrUniversity\",\n        \"name\": \"Siberian Federal University\"\n      },\n      \"knowsAbout\": [\n        \"Web development\",\n        \"Frontend development\",\n        \"Backend development\",\n        \"HTML5\",\n        \"CSS3\",\n        \"JavaScript\",\n        \"Node.js\",\n        \"Express.js\",\n        \"REST API\",\n        \"Prisma ORM\",\n        \"PostgreSQL\",\n        \"SQLite\",\n        \"Linux\",\n        \"Nginx\",\n        \"PWA\"\n      ],\n      \"sameAs\": [\n        \"https://github.com/PabloAlligator\",\n        \"https://t.me/WinnerInYourselfWar\"\n      ]\n    },\n    {\n      \"@type\": \"Organization\",\n      \"@id\": \"https://shumdev.ru/#organization\",\n      \"name\": \"ShumDev\",\n      \"url\": \"https://shumdev.ru/\",\n      \"founder\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      }\n    },\n    {\n      \"@type\": \"WebSite\",\n      \"@id\": \"https://ps.shumdev.ru/#website\",\n      \"url\": \"https://ps.shumdev.ru/\",\n      \"name\": \"Pavel Shumilov | ShumDev\",\n      \"inLanguage\": [\n        \"en\",\n        \"ru\",\n        \"th\"\n      ],\n      \"publisher\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      }\n    }\n  ]\n}</script>"], "ru": ["<link data-seo=\"\" href=\"https://ps.shumdev.ru/ru/\" rel=\"canonical\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/\" hreflang=\"en\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/ru/\" hreflang=\"ru\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/th/\" hreflang=\"th\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/\" hreflang=\"x-default\" rel=\"alternate\"/>", "<meta content=\"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1\" data-seo=\"\" name=\"robots\"/>", "<meta content=\"Павел Шумилов\" data-seo=\"\" name=\"author\"/>", "<meta content=\"profile\" data-seo=\"\" property=\"og:type\"/>", "<meta content=\"Павел Шумилов — Full-Stack разработчик | ShumDev\" data-seo=\"\" property=\"og:title\"/>", "<meta content=\"Павел Шумилов — full-stack разработчик и сооснователь ShumDev. Разработка сайтов, фронтенд, бэкенд, REST API и архитектура баз данных. Таиланд.\" data-seo=\"\" property=\"og:description\"/>", "<meta content=\"https://ps.shumdev.ru/ru/\" data-seo=\"\" property=\"og:url\"/>", "<meta content=\"ShumDev\" data-seo=\"\" property=\"og:site_name\"/>", "<meta content=\"ru_RU\" data-seo=\"\" property=\"og:locale\"/>", "<meta content=\"https://ps.shumdev.ru/site/img/hero/portrait.webp\" data-seo=\"\" property=\"og:image\"/>", "<meta content=\"1057\" data-seo=\"\" property=\"og:image:width\"/>", "<meta content=\"928\" data-seo=\"\" property=\"og:image:height\"/>", "<meta content=\"Павел Шумилов\" data-seo=\"\" property=\"og:image:alt\"/>", "<meta content=\"image/webp\" data-seo=\"\" property=\"og:image:type\"/>", "<meta content=\"en_US\" data-seo=\"\" property=\"og:locale:alternate\"/>", "<meta content=\"th_TH\" data-seo=\"\" property=\"og:locale:alternate\"/>", "<meta content=\"summary_large_image\" data-seo=\"\" name=\"twitter:card\"/>", "<meta content=\"Павел Шумилов — Full-Stack разработчик | ShumDev\" data-seo=\"\" name=\"twitter:title\"/>", "<meta content=\"Павел Шумилов — full-stack разработчик и сооснователь ShumDev. Разработка сайтов, фронтенд, бэкенд, REST API и архитектура баз данных. Таиланд.\" data-seo=\"\" name=\"twitter:description\"/>", "<meta content=\"https://ps.shumdev.ru/site/img/hero/portrait.webp\" data-seo=\"\" name=\"twitter:image\"/>", "<meta content=\"Павел Шумилов\" data-seo=\"\" name=\"twitter:image:alt\"/>", "<script data-seo=\"\" type=\"application/ld+json\">{\n  \"@context\": \"https://schema.org\",\n  \"@graph\": [\n    {\n      \"@type\": \"ProfilePage\",\n      \"@id\": \"https://ps.shumdev.ru/ru/#profile-page\",\n      \"url\": \"https://ps.shumdev.ru/ru/\",\n      \"name\": \"Павел Шумилов — Full-Stack разработчик | ShumDev\",\n      \"description\": \"Павел Шумилов — full-stack разработчик и сооснователь ShumDev. Разработка сайтов, фронтенд, бэкенд, REST API и архитектура баз данных. Таиланд.\",\n      \"inLanguage\": \"ru\",\n      \"mainEntity\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      },\n      \"isPartOf\": {\n        \"@id\": \"https://ps.shumdev.ru/#website\"\n      }\n    },\n    {\n      \"@type\": \"Person\",\n      \"@id\": \"https://ps.shumdev.ru/#person\",\n      \"name\": \"Pavel Shumilov\",\n      \"alternateName\": [\n        \"Павел Шумилов\",\n        \"พาเวล ชูมิลอฟ\"\n      ],\n      \"url\": \"https://ps.shumdev.ru/\",\n      \"image\": \"https://ps.shumdev.ru/site/img/hero/portrait.webp\",\n      \"jobTitle\": \"Full-Stack инженер-программист и сооснователь ShumDev\",\n      \"description\": \"Full-Stack инженер-программист, предприниматель и сооснователь ShumDev, специализирующийся на создании надёжных, масштабируемых и продуманных цифровых продуктов.\",\n      \"worksFor\": {\n        \"@id\": \"https://shumdev.ru/#organization\"\n      },\n      \"alumniOf\": {\n        \"@type\": \"CollegeOrUniversity\",\n        \"name\": \"Siberian Federal University\"\n      },\n      \"knowsAbout\": [\n        \"Web development\",\n        \"Frontend development\",\n        \"Backend development\",\n        \"HTML5\",\n        \"CSS3\",\n        \"JavaScript\",\n        \"Node.js\",\n        \"Express.js\",\n        \"REST API\",\n        \"Prisma ORM\",\n        \"PostgreSQL\",\n        \"SQLite\",\n        \"Linux\",\n        \"Nginx\",\n        \"PWA\"\n      ],\n      \"sameAs\": [\n        \"https://github.com/PabloAlligator\",\n        \"https://t.me/WinnerInYourselfWar\"\n      ]\n    },\n    {\n      \"@type\": \"Organization\",\n      \"@id\": \"https://shumdev.ru/#organization\",\n      \"name\": \"ShumDev\",\n      \"url\": \"https://shumdev.ru/\",\n      \"founder\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      }\n    },\n    {\n      \"@type\": \"WebSite\",\n      \"@id\": \"https://ps.shumdev.ru/#website\",\n      \"url\": \"https://ps.shumdev.ru/\",\n      \"name\": \"Pavel Shumilov | ShumDev\",\n      \"inLanguage\": [\n        \"en\",\n        \"ru\",\n        \"th\"\n      ],\n      \"publisher\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      }\n    }\n  ]\n}</script>"], "th": ["<link data-seo=\"\" href=\"https://ps.shumdev.ru/th/\" rel=\"canonical\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/\" hreflang=\"en\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/ru/\" hreflang=\"ru\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/th/\" hreflang=\"th\" rel=\"alternate\"/>", "<link data-seo=\"\" href=\"https://ps.shumdev.ru/\" hreflang=\"x-default\" rel=\"alternate\"/>", "<meta content=\"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1\" data-seo=\"\" name=\"robots\"/>", "<meta content=\"พาเวล ชูมิลอฟ\" data-seo=\"\" name=\"author\"/>", "<meta content=\"profile\" data-seo=\"\" property=\"og:type\"/>", "<meta content=\"พาเวล ชูมิลอฟ — นักพัฒนาฟูลสแตก | ShumDev\" data-seo=\"\" property=\"og:title\"/>", "<meta content=\"พาเวล ชูมิลอฟ — วิศวกรซอฟต์แวร์ฟูลสแตกและผู้ร่วมก่อตั้ง ShumDev พัฒนาเว็บไซต์ ฟรอนต์เอนด์ แบ็กเอนด์ REST API และฐานข้อมูล พำนักในประเทศไทย\" data-seo=\"\" property=\"og:description\"/>", "<meta content=\"https://ps.shumdev.ru/th/\" data-seo=\"\" property=\"og:url\"/>", "<meta content=\"ShumDev\" data-seo=\"\" property=\"og:site_name\"/>", "<meta content=\"th_TH\" data-seo=\"\" property=\"og:locale\"/>", "<meta content=\"https://ps.shumdev.ru/site/img/hero/portrait.webp\" data-seo=\"\" property=\"og:image\"/>", "<meta content=\"1057\" data-seo=\"\" property=\"og:image:width\"/>", "<meta content=\"928\" data-seo=\"\" property=\"og:image:height\"/>", "<meta content=\"พาเวล ชูมิลอฟ\" data-seo=\"\" property=\"og:image:alt\"/>", "<meta content=\"image/webp\" data-seo=\"\" property=\"og:image:type\"/>", "<meta content=\"en_US\" data-seo=\"\" property=\"og:locale:alternate\"/>", "<meta content=\"ru_RU\" data-seo=\"\" property=\"og:locale:alternate\"/>", "<meta content=\"summary_large_image\" data-seo=\"\" name=\"twitter:card\"/>", "<meta content=\"พาเวล ชูมิลอฟ — นักพัฒนาฟูลสแตก | ShumDev\" data-seo=\"\" name=\"twitter:title\"/>", "<meta content=\"พาเวล ชูมิลอฟ — วิศวกรซอฟต์แวร์ฟูลสแตกและผู้ร่วมก่อตั้ง ShumDev พัฒนาเว็บไซต์ ฟรอนต์เอนด์ แบ็กเอนด์ REST API และฐานข้อมูล พำนักในประเทศไทย\" data-seo=\"\" name=\"twitter:description\"/>", "<meta content=\"https://ps.shumdev.ru/site/img/hero/portrait.webp\" data-seo=\"\" name=\"twitter:image\"/>", "<meta content=\"พาเวล ชูมิลอฟ\" data-seo=\"\" name=\"twitter:image:alt\"/>", "<script data-seo=\"\" type=\"application/ld+json\">{\n  \"@context\": \"https://schema.org\",\n  \"@graph\": [\n    {\n      \"@type\": \"ProfilePage\",\n      \"@id\": \"https://ps.shumdev.ru/th/#profile-page\",\n      \"url\": \"https://ps.shumdev.ru/th/\",\n      \"name\": \"พาเวล ชูมิลอฟ — นักพัฒนาฟูลสแตก | ShumDev\",\n      \"description\": \"พาเวล ชูมิลอฟ — วิศวกรซอฟต์แวร์ฟูลสแตกและผู้ร่วมก่อตั้ง ShumDev พัฒนาเว็บไซต์ ฟรอนต์เอนด์ แบ็กเอนด์ REST API และฐานข้อมูล พำนักในประเทศไทย\",\n      \"inLanguage\": \"th\",\n      \"mainEntity\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      },\n      \"isPartOf\": {\n        \"@id\": \"https://ps.shumdev.ru/#website\"\n      }\n    },\n    {\n      \"@type\": \"Person\",\n      \"@id\": \"https://ps.shumdev.ru/#person\",\n      \"name\": \"Pavel Shumilov\",\n      \"alternateName\": [\n        \"Павел Шумилов\",\n        \"พาเวล ชูมิลอฟ\"\n      ],\n      \"url\": \"https://ps.shumdev.ru/\",\n      \"image\": \"https://ps.shumdev.ru/site/img/hero/portrait.webp\",\n      \"jobTitle\": \"วิศวกรซอฟต์แวร์ฟูลสแตกและผู้ร่วมก่อตั้ง ShumDev\",\n      \"description\": \"ผมเป็นวิศวกรซอฟต์แวร์ฟูลสแตก ผู้ประกอบการ และผู้ร่วมก่อตั้ง ShumDev มุ่งเน้นการสร้างผลิตภัณฑ์ดิจิทัลที่เชื่อถือได้ รองรับการขยายตัว และได้รับการออกแบบอย่างรอบคอบ\",\n      \"worksFor\": {\n        \"@id\": \"https://shumdev.ru/#organization\"\n      },\n      \"alumniOf\": {\n        \"@type\": \"CollegeOrUniversity\",\n        \"name\": \"Siberian Federal University\"\n      },\n      \"knowsAbout\": [\n        \"Web development\",\n        \"Frontend development\",\n        \"Backend development\",\n        \"HTML5\",\n        \"CSS3\",\n        \"JavaScript\",\n        \"Node.js\",\n        \"Express.js\",\n        \"REST API\",\n        \"Prisma ORM\",\n        \"PostgreSQL\",\n        \"SQLite\",\n        \"Linux\",\n        \"Nginx\",\n        \"PWA\"\n      ],\n      \"sameAs\": [\n        \"https://github.com/PabloAlligator\",\n        \"https://t.me/WinnerInYourselfWar\"\n      ]\n    },\n    {\n      \"@type\": \"Organization\",\n      \"@id\": \"https://shumdev.ru/#organization\",\n      \"name\": \"ShumDev\",\n      \"url\": \"https://shumdev.ru/\",\n      \"founder\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      }\n    },\n    {\n      \"@type\": \"WebSite\",\n      \"@id\": \"https://ps.shumdev.ru/#website\",\n      \"url\": \"https://ps.shumdev.ru/\",\n      \"name\": \"Pavel Shumilov | ShumDev\",\n      \"inLanguage\": [\n        \"en\",\n        \"ru\",\n        \"th\"\n      ],\n      \"publisher\": {\n        \"@id\": \"https://ps.shumdev.ru/#person\"\n      }\n    }\n  ]\n}</script>"]};
  function navigate(next, push) {
    if (!supported.includes(next) || next === language) return;
    if (push) history.pushState(history.state, '', routes[next]);
    const template = document.createElement('template');
    template.innerHTML = seo[next].join('');
    document.head.querySelectorAll('[data-seo]').forEach(node => node.remove());
    document.head.append(template.content);
    select(next);
  }
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[data-language]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    if (!supported.includes(link.dataset.language)) return;
    event.preventDefault();
    navigate(link.dataset.language, true);
  });
  window.addEventListener('popstate', () => {
    const next = supported.find(lang => routes[lang] === location.pathname);
    if (next) navigate(next, false);
  });
  select(document.documentElement.lang);
})();
