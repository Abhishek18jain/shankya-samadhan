import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Admin, Category, Punyarjak, SiteSettings } from '../models/index.js';

const DEFAULT_CATEGORIES = [
  {
    slug: 'daily-conduct',
    name: {
      hi: 'दैनिक आचार एवं साधना',
      en: 'Daily Conduct & Practice',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] दैनिक जीवन, नियम और आचार से जुड़े सत्यापित प्रश्न।',
      en: '[Placeholder description] Verified questions relating to daily conduct and discipline.',
    },
    displayOrder: 1,
  },
  {
    slug: 'core-principles',
    name: {
      hi: 'तत्वज्ञान एवं सिद्धांत',
      en: 'Core Principles & Philosophy',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] मूल सिद्धांतों और दार्शनिक विषयों पर संपादित उत्तर।',
      en: '[Placeholder description] Verified editorial answers on foundational principles.',
    },
    displayOrder: 2,
  },
  {
    slug: 'family-and-society',
    name: {
      hi: 'परिवार एवं समाज',
      en: 'Family & Society',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] पारिवारिक दायित्वों एवं सामाजिक व्यवहार संबंधी जिज्ञासाएँ।',
      en: '[Placeholder description] Questions addressing family responsibilities and community life.',
    },
    displayOrder: 3,
  },
  {
    slug: 'study-and-reflection',
    name: {
      hi: 'स्वाध्याय एवं अध्ययन',
      en: 'Study & Self-Reflection',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] स्वाध्याय विधि, ग्रंथ अध्ययन और चिंतन से संबंधित प्रश्न।',
      en: '[Placeholder description] Guidance placeholders on study methods and reflection.',
    },
    displayOrder: 4,
  },
];

const DEFAULT_PUNYARJAKS = Array.from({ length: 10 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return {
    name: `Punyarjak Name ${num}`,
    city: `City ${num}`,
    nameLocalized: {
      hi: `पुण्यार्जक नाम ${num}`,
      en: `Punyarjak Name ${num}`,
    },
    cityLocalized: {
      hi: `नगर ${num}`,
      en: `City ${num}`,
    },
    photoUrl: '',
    displayOrder: idx + 1,
  };
});

async function seed(): Promise<void> {
  if (!env.adminEmail || !env.adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in server/.env');
  }

  await connectDatabase();

  // 1. Initialize default Admin account from server/.env ONLY if it does not already exist.
  // Never overwrite an existing admin's password automatically.
  const adminEmail = env.adminEmail.toLowerCase().trim();
  const existingAdmin = await Admin.findOne({ email: adminEmail }).lean();

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await Admin.create({
      email: adminEmail,
      passwordHash,
      displayName: 'Editorial Administrator',
      role: 'admin',
    });
    console.log(`[Seed] Created initial Admin account: ${adminEmail}`);
  } else {
    console.log(
      `[Seed] Admin account already exists (${adminEmail}); existing password preserved.`
    );
  }

  // 2. Seed 4 bilingual categories (idempotent by slug)
  for (const cat of DEFAULT_CATEGORIES) {
    await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
  }
  console.log(`[Seed] Ensured ${DEFAULT_CATEGORIES.length} bilingual categories.`);

  // 3. Seed default SiteSettings singleton
  await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    {
      $setOnInsert: {
        key: 'default',
        contactEmail: 'contact-placeholder@example.org',
        contactAddress: '[Placeholder Address] Institutional Office, City, India',
        contactPhone: '+91 00000 00000 (Placeholder)',
        contactHours: 'Office Hours: [Placeholder Schedule]',
        footerNote: {
          hi: '[प्लेसहोल्डर] जिज्ञासा समाधान अक्टूबर 2026 से आयोजित सत्यापित प्रश्नोत्तर सत्रों का एक सुव्यवस्थित द्विभाषी ज्ञान संग्रहालय है।',
          en: '[Placeholder] Jigyasa Samadhan is a structured, verified bilingual Q&A knowledge archive preserving sessions from October 2026 onward.',
        },
      },
    },
    { upsert: true, new: true }
  );
  console.log('[Seed] Ensured default SiteSettings document.');

  // 4. Seed 10 placeholder Punyarjak records (only if collection is empty)
  const existingPatronCount = await Punyarjak.countDocuments();
  if (existingPatronCount === 0) {
    await Punyarjak.insertMany(DEFAULT_PUNYARJAKS);
    console.log(`[Seed] Inserted ${DEFAULT_PUNYARJAKS.length} placeholder Punyarjak records.`);
  } else {
    console.log(
      `[Seed] Punyarjak collection already has ${existingPatronCount} record(s); skipped.`
    );
  }

  await disconnectDatabase();
  console.log('[Seed] Complete.');
}

seed().catch(async (error) => {
  console.error('[Seed] Error:', error);
  await disconnectDatabase();
  process.exit(1);
});
