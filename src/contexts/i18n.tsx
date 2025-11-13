'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type SupportedLang = 'en' | 'fr' | 'kn' | 'hi' | 'ml';

type Dict = Record<string, string>;

const dictionaries: Record<SupportedLang, Dict> = {
  en: {
    app_name: 'FarmChat AI',
    hero_title: 'AI-Powered Agricultural Assistant',
    hero_desc: 'Get expert farming advice, crop disease detection, and data insights. Ask about crop management, soil health, weather, and best farming practices.',
    whatsapp_quick: 'Quick Access via WhatsApp',
    ai_chat_assistant: 'AI Farming Assistant',
    ask_anything: 'Ask about farming, crops, or soil...',
    guest_limited: 'Guest users have limited features. Login for full access to disease detection and data analysis.',
    dashboard_title: 'Farm Analytics Dashboard',
    date_label_all: 'All Data Types',
    stats_total_records: 'Total Records',
    stats_avg_temp: 'Avg. Temperature',
    stats_unique_species: 'Crop Types',
    stats_avg_salinity: 'Soil pH',
    trends_title: 'Agricultural Trends',
    trends_desc: 'Monthly crop yield and soil health metrics.',
    dataset_dashboard: 'Farm Data Dashboard',
    upload_your_own: 'Upload Your Farm Data',
    upload_desc: 'Upload a CSV with your farm data (yields, soil tests, weather logs) and explore it interactively with our advanced analytics tools.',
    go_to_dataset: 'Go to Farm Data Dashboard',
    language: 'Language',
  },
  fr: {
    app_name: 'FarmChat IA',
    hero_title: "Assistant agricole alimenté par l'IA",
    hero_desc: "Obtenez des conseils d'experts en agriculture, détection de maladies des cultures et analyses de données.",
    whatsapp_quick: 'Accès rapide via WhatsApp',
    ai_chat_assistant: "Assistant agricole IA", 
    ask_anything: 'Demandez sur l\'agriculture, les cultures...',
    guest_limited: 'Les invités ont des fonctionnalités limitées. Connectez-vous pour un accès complet.',
    dashboard_title: 'Tableau de bord agricole',
    date_label_all: 'Tous les types de données',
    stats_total_records: 'Enregistrements totaux',
    stats_avg_temp: 'Température moy.',
    stats_unique_species: 'Types de cultures',
    stats_avg_salinity: 'pH du sol',
    trends_title: 'Tendances agricoles',
    trends_desc: 'Rendements des cultures et santé du sol mensuels.',
    dataset_dashboard: 'Tableau de bord des données agricoles',
    upload_your_own: 'Télécharger vos données agricoles',
    upload_desc: 'Téléchargez un CSV avec vos données agricoles et explorez-les.',
    go_to_dataset: 'Aller au tableau de bord des données agricoles',
    language: 'Langue',
  },
  kn: {
    app_name: 'ಫಾರ್ಮ್‌ಚ್ಯಾಟ್ AI',
    hero_title: 'AI-ಶಕ್ತಿಯ ಕೃಷಿ ಸಹಾಯಕ',
    hero_desc: 'ತಜ್ಞ ಕೃಷಿ ಸಲಹೆ, ಬೆಳೆ ರೋಗ ಪತ್ತೆ ಮತ್ತು ಡೇಟಾ ಒಳನೋಟಗಳನ್ನು ಪಡೆಯಿರಿ.',
    whatsapp_quick: 'ವಾಟ್ಸ್ಯಾಪ್ ಮುಖಾಂತರ ತ್ವರಿತ ಪ್ರವೇಶ',
    ai_chat_assistant: 'AI ಕೃಷಿ ಸಹಾಯಕ',
    ask_anything: 'ಕೃಷಿ, ಬೆಳೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ...',
    guest_limited: 'ಅತಿಥಿಗಳಿಗೆ ಸೀಮಿತ ವೈಶಿಷ್ಟ್ಯಗಳು. ಸಂಪೂರ್ಣ ಪ್ರವೇಶಕ್ಕೆ ಲಾಗಿನ್ ಮಾಡಿ.',
    dashboard_title: 'ಕೃಷಿ ವಿಶ್ಲೇಷಣಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    date_label_all: 'ಎಲ್ಲಾ ಡೇಟಾ ಪ್ರಕಾರಗಳು',
    stats_total_records: 'ಒಟ್ಟು ದಾಖಲೆಗಳು',
    stats_avg_temp: 'ಸರಾಸರಿ ತಾಪಮಾನ',
    stats_unique_species: 'ಬೆಳೆ ಪ್ರಕಾರಗಳು',
    stats_avg_salinity: 'ಮಣ್ಣಿನ pH',
    trends_title: 'ಕೃಷಿ ಪ್ರವೃತ್ತಿಗಳು',
    trends_desc: 'ತಿಂಗಳ ಬೆಳೆ ಇಳುವರಿ ಮತ್ತು ಮಣ್ಣಿನ ಆರೋಗ್ಯ.',
    dataset_dashboard: 'ಕೃಷಿ ಡೇಟಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    upload_your_own: 'ನಿಮ್ಮ ಕೃಷಿ ಡೇಟಾ ಅಪ್ಲೋಡ್ ಮಾಡಿ',
    upload_desc: 'ನಿಮ್ಮ ಕೃಷಿ ಡೇಟಾದೊಂದಿಗೆ CSV ಅನ್ನು ಅಪ್ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಅನ್ವೇಷಿಸಿ.',
    go_to_dataset: 'ಕೃಷಿ ಡೇಟಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ',
    language: 'ಭಾಷೆ',
  },
  hi: {
    app_name: 'फार्मचैट AI',
    hero_title: 'AI-संचालित कृषि सहायक',
    hero_desc: 'विशेषज्ञ कृषि सलाह, फसल रोग पहचान और डेटा अंतर्दृष्टि प्राप्त करें।',
    whatsapp_quick: 'व्हाट्सएप से त्वरित पहुँच',
    ai_chat_assistant: 'AI कृषि सहायक',
    ask_anything: 'कृषि, फसलों के बारे में पूछें...',
    guest_limited: 'अतिथि उपयोगकर्ताओं के लिए सीमित सुविधाएँ। पूर्ण पहुँच के लिए लॉगिन करें।',
    dashboard_title: 'कृषि विश्लेषण डैशबोर्ड',
    date_label_all: 'सभी डेटा प्रकार',
    stats_total_records: 'कुल रिकॉर्ड',
    stats_avg_temp: 'औसत तापमान',
    stats_unique_species: 'फसल प्रकार',
    stats_avg_salinity: 'मिट्टी का pH',
    trends_title: 'कृषि रुझान',
    trends_desc: 'मासिक फसल उपज और मिट्टी स्वास्थ्य।',
    dataset_dashboard: 'कृषि डेटा डैशबोर्ड',
    upload_your_own: 'अपना कृषि डेटा अपलोड करें',
    upload_desc: 'अपने कृषि डेटा के साथ CSV अपलोड करें और एक्सप्लोर करें।',
    go_to_dataset: 'कृषि डेटा डैशबोर्ड पर जाएं',
    language: 'भाषा',
  },
  ml: {
    app_name: 'ഫാംചാറ്റ് AI',
    hero_title: 'AI-ശക്തമായ കൃഷി സഹായി',
    hero_desc: 'വിദഗ്ധ കൃഷി ഉപദേശം, വിള രോഗ കണ്ടെത്തൽ, ഡാറ്റാ ഒളിനോട്ടങ്ങൾ നേടുക.',
    whatsapp_quick: 'വാട്ട്സ്ആപ്പ് വഴി ക്വിക്ക് ആക്‌സസ്',
    ai_chat_assistant: 'AI കൃഷി സഹായി',
    ask_anything: 'കൃഷി, വിളകളെക്കുറിച്ച് ചോദിക്കുക...',
    guest_limited: 'അതിഥികൾക്ക് പരിമിത സവിശേഷതകൾ. പൂർണ്ണ ആക്സസിന് ലോഗിൻ ചെയ്യുക.',
    dashboard_title: 'കൃഷി വിശ്ലേഷണ ഡാഷ്ബോർഡ്',
    date_label_all: 'എല്ലാ ഡേറ്റാ തരം',
    stats_total_records: 'ആകെ റെക്കോർഡുകൾ',
    stats_avg_temp: 'ശരാശരി താപനില',
    stats_unique_species: 'വിള തരങ്ങൾ',
    stats_avg_salinity: 'മണ്ണ് pH',
    trends_title: 'കൃഷി പ്രവണതകൾ',
    trends_desc: 'മാസാന്തര വിള വിളവും മണ്ണ് ആരോഗ്യവും.',
    dataset_dashboard: 'കൃഷി ഡാറ്റാ ഡാഷ്ബോർഡ്',
    upload_your_own: 'നിങ്ങളുടെ കൃഷി ഡാറ്റാ അപ്‌ലോഡ് ചെയ്യുക',
    upload_desc: 'നിങ്ങളുടെ കൃഷി ഡാറ്റയുമായി CSV അപ്‌ലോഡ് ചെയ്യുക.',
    go_to_dataset: 'കൃഷി ഡാറ്റാ ഡാഷ്ബോർഡിലേക്ക് പോകുക',
    language: 'ഭാഷ',
  },
};

type I18nCtx = {
  lang: SupportedLang;
  setLang: (l: SupportedLang) => void;
  t: (key: keyof typeof dictionaries['en']) => string;
};

const Ctx = createContext<I18nCtx | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SupportedLang>('en');

  useEffect(() => {
    const saved = localStorage.getItem('fc_lang') as SupportedLang | null;
    if (saved) setLangState(saved);
  }, []);

  const setLang = (l: SupportedLang) => {
    setLangState(l);
    localStorage.setItem('fc_lang', l);
  };

  const t = useMemo(() => {
    const dict = dictionaries[lang];
    return (key: keyof typeof dictionaries['en']) => dict[key] ?? dictionaries.en[key];
  }, [lang]);

  return (
    <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used within LanguageProvider');
  return ctx;
}


