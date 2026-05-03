import { ThreatData, IPCSection } from '../types';

export const ipcSections: IPCSection[] = [
  {
    section: "IPC 506",
    title: "Criminal Intimidation",
    description: "Whoever commits criminal intimidation shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both.",
    punishment: "Imprisonment up to 2 years or fine or both",
    category: "Intimidation"
  },
  {
    section: "IPC 354A",
    title: "Sexual Harassment",
    description: "A man committing any of the following acts: physical contact and advances involving unwelcome and explicit sexual overtures, or making sexually coloured remarks.",
    punishment: "Imprisonment up to 3 years and fine",
    category: "Sexual Offenses"
  },
  {
    section: "IPC 509",
    title: "Word, Gesture or Act Intended to Insult Modesty of Woman",
    description: "Whoever, intending to insult the modesty of any woman, utters any word, makes any sound or gesture, or exhibits any object.",
    punishment: "Imprisonment up to 3 years or fine or both",
    category: "Women Safety"
  },
  {
    section: "IPC 153A",
    title: "Promoting Enmity Between Different Groups",
    description: "Whoever by words, either spoken or written, or by signs, or by visible representations or otherwise, promotes or attempts to promote disharmony or feelings of enmity, hatred or ill-will between different religious, racial, language or regional groups.",
    punishment: "Imprisonment up to 3 years or fine or both",
    category: "Communal Harmony"
  },
  {
    section: "IPC 420",
    title: "Cheating and Dishonestly Inducing Delivery of Property",
    description: "Whoever cheats and thereby dishonestly induces the person deceived to deliver any property to any person, or to make, alter or destroy the whole or any part of a valuable security.",
    punishment: "Imprisonment up to 7 years and fine",
    category: "Fraud"
  },
  {
    section: "IPC 384",
    title: "Punishment for Extortion",
    description: "Whoever commits extortion shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.",
    punishment: "Imprisonment up to 3 years or fine or both",
    category: "Extortion"
  }
];

export const generateMockThreats = (): ThreatData[] => {
  const platforms = ['Reddit', 'Twitter'] as const;
  const threatTypes = [
    'Cyberbullying', 'Blackmailing', 'Identity Threat', 'Mental Harassment', 
    'Sexual Content', 'Communal Threat', 'Gender/Racial Abuse', 'Digital Arrest'
  ] as const;
  const sentiments = ['Positive', 'Neutral', 'Negative'] as const;
  const locations = ['Delhi', 'Chandigarh', 'Mumbai', 'Bangalore', 'Kolkata', 'Chennai'];

  const mockContents = [
    "I'll make sure you regret this decision. I know where you live and work.",
    "Your photos will be all over the internet if you don't pay me ₹50,000.",
    "People like you don't deserve to live in this country. Get out!",
    "I have your personal details. Transfer money or face consequences.",
    "You're such a loser, everyone knows how pathetic you are.",
    "I'll ruin your reputation if you don't do what I say.",
    "Your kind doesn't belong here. We know how to deal with people like you.",
    "Pay up or I'll release those private messages to your family.",
    "You deserve all the bad things happening to you, maybe worse.",
    "I'll make sure you lose your job and friends if you don't comply.",
    "Your community is the reason for all problems in our society.",
    "I have compromising information about you. Meet my demands or else."
  ];

  return Array.from({ length: 150 }, (_, i) => {
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    const threatType = threatTypes[Math.floor(Math.random() * threatTypes.length)];
    const severityScore = Math.random();
    const ipcSection = ipcSections[Math.floor(Math.random() * ipcSections.length)];
    
    return {
      id: `threat-${i + 1}`,
      platform,
      userId: platform === 'Reddit' ? `u/user${i + 1}` : `@user${i + 1}`,
      content: mockContents[Math.floor(Math.random() * mockContents.length)],
      threatType,
      severityScore,
      sentiment: sentiments[Math.floor(Math.random() * sentiments.length)],
      ipcSection: ipcSection.section,
      ipcDescription: ipcSection.description,
      punishment: ipcSection.punishment,
      timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      location: locations[Math.floor(Math.random() * locations.length)],
      resolved: Math.random() > 0.7
    };
  });
};

export const mockThreats = generateMockThreats();