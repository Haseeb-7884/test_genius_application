// Legal text for the TestGenius Android/iOS app. Written for what the app really does today:
// free MCQ practice (Practice, Drill and Mock test modes), with no accounts, no payments,
// no certificates, no ads and no analytics inside the app. Update these (and the date) before
// releasing any version that changes this — for example adding ads (AdMob) or sign-in.

export interface LegalSection { title: string; paragraphs?: string[]; bullets?: string[] }
export interface LegalDoc { title: string; subtitle: string; updated: string; intro: string; sections: LegalSection[] }

const UPDATED = 'December 19, 2026';
const CONTACT_LINE = 'Questions? Email support@testgenius.pk or open More > Contact in the app.';

export const PRIVACY: LegalDoc = {
  title: 'Privacy Policy',
  subtitle: 'What the TestGenius app collects (very little), and why.',
  updated: UPDATED,
  intro:
    'The TestGenius app gives you free MCQ practice for Pakistan\'s competitive exams, in Practice, Drill and Mock test modes. You do not need an account to use it, and the app does not ask for your name, email, phone number or location. This page explains exactly what happens to your information.',
  sections: [
    {
      title: 'Information we collect',
      paragraphs: [
        'The app itself does not collect personal information. You can practise MCQs and take drills and mock tests without giving us anything about you. Your answers and scores stay on your phone during the session and are not stored against a profile.',
        'Like any app that loads content from the internet, the app requests subjects and questions from our own server. Our server receives standard technical details with each request, such as your IP address and the app version, which we use only to deliver the content, keep the service secure and prevent abuse.',
      ],
    },
    {
      title: 'When you contact us',
      paragraphs: [
        'If you tap Email, Call or WhatsApp, the app opens your phone\'s own email, phone or WhatsApp app. Whatever you send is handled by that app and reaches us like a normal message. We use it only to reply to you.',
      ],
    },
    {
      title: 'Permissions',
      paragraphs: [
        'The app only needs internet access to load content. It does not use your camera, microphone, contacts, photos, files or location.',
      ],
    },
    {
      title: 'Advertising and analytics',
      paragraphs: [
        'This version of the app does not show ads and does not include analytics or tracking tools. If a future version adds them, this policy will be updated before that version is released, and it will explain what is collected and how to opt out.',
      ],
    },
    {
      title: 'Links to our website and other apps',
      paragraphs: [
        'Some buttons open our website (testgenius.pk) or other apps such as WhatsApp, Facebook or Instagram. Those have their own privacy policies; the website\'s policy is available at testgenius.pk/privacy.',
      ],
    },
    {
      title: 'Data storage and security',
      paragraphs: [
        'Our content is stored on secured servers that we run ourselves, and connections between the app and our server are encrypted (HTTPS). No online service can guarantee absolute security, but we take reasonable steps to protect information.',
      ],
    },
    {
      title: 'Your rights',
      paragraphs: [
        'You can ask us what information we hold about you, and ask us to correct or delete it, by writing to support@testgenius.pk.',
      ],
    },
    {
      title: "Children's privacy",
      paragraphs: [
        'TestGenius is a study app and does not knowingly collect personal information from children. If you believe a child has sent us personal information, please contact us so we can delete it.',
      ],
    },
    {
      title: 'Changes to this policy',
      paragraphs: [
        'We may update this policy from time to time. The "Last updated" date at the top shows the latest version. ' + CONTACT_LINE,
      ],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: 'Terms & Conditions',
  subtitle: 'The simple rules for using the TestGenius app.',
  updated: UPDATED,
  intro: 'By installing or using the TestGenius app you agree to these terms. They are short and written in plain language.',
  sections: [
    {
      title: 'What the app provides',
      bullets: [
        'Free multiple-choice questions (MCQs), organised by category and subject, with answers and explanations',
        'Practice mode: untimed, with the answer after every question',
        'Drill mode: short timed rounds at one difficulty level',
        'Mock test mode: a timed test with the result at the end',
      ],
      paragraphs: ['The app is free. No account or payment is needed to use it. Scores are for your own practice and are not official results.'],
    },
    {
      title: 'Acceptable use',
      paragraphs: ['You agree not to:'],
      bullets: [
        'Use the app for any unlawful purpose or in violation of these terms',
        'Try to break, overload or gain unauthorised access to the app or our servers',
        'Copy, republish, scrape in bulk or resell our questions or other material without permission',
        'Modify, reverse-engineer or redistribute the app',
      ],
    },
    {
      title: 'Content and intellectual property',
      paragraphs: [
        'All questions, explanations, the TestGenius name and logo, and other material in the app belong to TestGenius unless stated otherwise. You may use the content for your own personal, non-commercial study.',
        'Our content is reviewed before it is published, but we do not guarantee that every item is complete, current or error-free. See the Disclaimer for more.',
      ],
    },
    {
      title: 'Links to other services',
      paragraphs: [
        'The app may open our website or other apps (for example WhatsApp). We are not responsible for the content or practices of other services.',
      ],
    },
    {
      title: 'Availability and updates',
      paragraphs: [
        'We work to keep the app available, but it may sometimes be unavailable for maintenance or reasons outside our control. We may update, change or remove features at any time.',
      ],
    },
    {
      title: 'Limitation of liability',
      paragraphs: [
        'The app is provided "as is" and "as available". To the fullest extent permitted by law, TestGenius is not liable for any indirect or consequential loss arising from your use of the app.',
      ],
    },
    {
      title: 'Changes to these terms',
      paragraphs: [
        'We may update these terms from time to time. Continuing to use the app after a change means you accept the updated terms. ' + CONTACT_LINE,
      ],
    },
  ],
};

export const DISCLAIMER: LegalDoc = {
  title: 'Disclaimer',
  subtitle: 'What our MCQs and test scores are, and what they are not.',
  updated: UPDATED,
  intro: 'Please read this before using the TestGenius app.',
  sections: [
    {
      title: 'Independent platform, no government affiliation',
      paragraphs: [
        'TestGenius is an independent, privately run educational platform. We are not affiliated with, endorsed by, or acting on behalf of the Federal Public Service Commission (FPSC), the Punjab Public Service Commission (PPSC), the National Testing Service (NTS), any other public service commission or testing agency, or any government ministry, department or body in Pakistan.',
        'Names of these organisations and their tests are used only to describe the exams our content relates to. Official announcements, results, admit cards and applications are available only on each organisation\'s own website. TestGenius never asks for fees or applications on their behalf.',
      ],
    },
    {
      title: 'Educational content',
      paragraphs: [
        'Questions and explanations are for practice and general education only. We do not guarantee that any question matches the content, format or difficulty of an official exam, or that using the app will lead to a particular result. Use TestGenius alongside official preparation material.',
      ],
    },
    {
      title: 'No certificates or qualifications',
      paragraphs: [
        'TestGenius does not issue certificates, diplomas or any qualification. Practice, drill and mock test scores in the app are for your own learning and are not an official assessment or result.',
      ],
    },
    {
      title: 'No professional advice',
      paragraphs: ['Content in the app is not professional, career, legal or financial advice. Always follow the official syllabus and instructions of your testing body.'],
    },
    {
      title: 'Accuracy and corrections',
      paragraphs: [
        'We review content before publishing and correct confirmed mistakes quickly, but errors can happen. If you find one, please tell us through More > Contact.',
      ],
    },
    {
      title: '"As is" basis',
      paragraphs: [
        'The app is provided "as is", without warranties of any kind, including accuracy, reliability or uninterrupted availability. ' + CONTACT_LINE,
      ],
    },
  ],
};

export const LEGAL_DOCS = { privacy: PRIVACY, terms: TERMS, disclaimer: DISCLAIMER } as const;
export type LegalId = keyof typeof LEGAL_DOCS;
