'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type SupportedLang = 'en' | 'fr' | 'kn' | 'hi' | 'ml';

type Dict = Record<string, string>;

const dictionaries: Record<SupportedLang, Dict> = {
  en: {
    app_name: 'FloatChat AI',
    hero_title: 'Conversational AI for Everyone',
    hero_desc: 'Chat naturally and get helpful answers on any topic. Try asking about plans, summaries, how-tos, or brainstorming.',
    whatsapp_quick: 'Quick Access via WhatsApp',
    ai_chat_assistant: 'AI Chat Assistant',
    ask_anything: 'Ask me anything',
    guest_limited: 'Guest users have limited chatbot features. Login for full access.',
    dashboard_title: 'Unified Analytics Dashboard',
    date_label_all: 'All Data Types',
    stats_total_records: 'Total Records',
    stats_avg_temp: 'Avg. Temperature',
    stats_unique_species: 'Unique Species',
    stats_avg_salinity: 'Avg. Salinity',
    trends_title: 'Oceanographic Trends',
    trends_desc: 'Monthly average temperature and salinity.',
    dataset_dashboard: 'Dataset Dashboard',
    upload_your_own: 'Upload Your Own Dataset',
    upload_desc: 'Upload a CSV from Google Sheets and explore it interactively with our advanced analytics tools.',
    go_to_dataset: 'Go to Dataset Dashboard',
    language: 'Language',
  },
  fr: {
    app_name: 'FloatChat IA',
    hero_title: 'IA conversationnelle pour tous',
    hero_desc: "Discutez naturellement et obtenez des réponses utiles sur n'importe quel sujet.",
    whatsapp_quick: 'Accès rapide via WhatsApp',
    ai_chat_assistant: "Assistant d'IA", 
    ask_anything: 'Demande-moi n’importe quoi',
    guest_limited: 'Les invités ont des fonctionnalités limitées. Connectez-vous pour un accès complet.',
    dashboard_title: 'Tableau de bord analytique unifié',
    date_label_all: 'Tous les types de données',
    stats_total_records: 'Enregistrements totaux',
    stats_avg_temp: 'Température moy.',
    stats_unique_species: 'Espèces uniques',
    stats_avg_salinity: 'Salinité moy.',
    trends_title: 'Tendances océanographiques',
    trends_desc: 'Moyennes mensuelles de température et salinité.',
    dataset_dashboard: 'Tableau de bord des jeux de données',
    upload_your_own: 'Télécharger votre propre jeu de données',
    upload_desc: 'Téléchargez un CSV depuis Google Sheets et explorez-le.',
    go_to_dataset: 'Aller au tableau de bord des jeux de données',
    language: 'Langue',
  },
  kn: {
    app_name: 'ಫ್ಲೋಟ್‌ಚ್ಯಾಟ್ AI',
    hero_title: 'ಎಲ್ಲರಿಗೂ ಸಂಭಾಷಣೆ AI',
    hero_desc: 'ಸ್ವಾಭಾವಿಕವಾಗಿ ಮಾತನಾಡಿ ಮತ್ತು ಸಹಾಯಕ ಉತ್ತರಗಳನ್ನು ಪಡೆಯಿರಿ.',
    whatsapp_quick: 'ವಾಟ್ಸ್ಯಾಪ್ ಮುಖಾಂತರ ತ್ವರಿತ ಪ್ರವೇಶ',
    ai_chat_assistant: 'AI ಚಾಟ್ ಸಹಾಯಕ',
    ask_anything: 'ಏನನ್ನಾದರೂ ಕೇಳಿ',
    guest_limited: 'ಅತಿಥಿಗಳಿಗೆ ಸೀಮಿತ ವೈಶಿಷ್ಟ್ಯಗಳು. ಸಂಪೂರ್ಣ ಪ್ರವೇಶಕ್ಕೆ ಲಾಗಿನ್ ಮಾಡಿ.',
    dashboard_title: 'ಏಕೀಕೃತ ವಿಶ್ಲೇಷಣಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    date_label_all: 'ಎಲ್ಲಾ ಡೇಟಾ ಪ್ರಕಾರಗಳು',
    stats_total_records: 'ಒಟ್ಟು ದಾಖಲೆಗಳು',
    stats_avg_temp: 'ಸರಾಸರಿ ತಾಪಮಾನ',
    stats_unique_species: 'ವಿಶಿಷ್ಟ ಪ್ರಜಾತಿಗಳು',
    stats_avg_salinity: 'ಸರಾಸರಿ ಉಪ್ಪುತನ',
    trends_title: 'ಸಮುದ್ರ ತಾಂಡವಗಳು',
    trends_desc: 'ತಿಂಗಳ ಸರಾಸರಿ ತಾಪಮಾನ ಮತ್ತು ಉಪ್ಪುತನ.',
    dataset_dashboard: 'ಡೇಟಾಸೆಟ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    upload_your_own: 'ನಿಮ್ಮ ಡೇಟಾಸೆಟ್ ಅಪ್ಲೋಡ್ ಮಾಡಿ',
    upload_desc: 'Google Sheets CSV ಅನ್ನು ಅಪ್ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಅನ್ವೇಷಿಸಿ.',
    go_to_dataset: 'ಡೇಟಾಸೆಟ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ',
    language: 'ಭಾಷೆ',
  },
  hi: {
    app_name: 'फ्लोटचैट AI',
    hero_title: 'सभी के लिए संवादात्मक AI',
    hero_desc: 'स्वाभाविक रूप से चैट करें और सहायक उत्तर पाएं।',
    whatsapp_quick: 'व्हाट्सएप से त्वरित पहुँच',
    ai_chat_assistant: 'एआई चैट सहायक',
    ask_anything: 'मुझसे कुछ भी पूछें',
    guest_limited: 'अतिथि उपयोगकर्ताओं के लिए सीमित सुविधाएँ। पूर्ण पहुँच के लिए लॉगिन करें।',
    dashboard_title: 'एकीकृत विश्लेषण डैशबोर्ड',
    date_label_all: 'सभी डेटा प्रकार',
    stats_total_records: 'कुल रिकॉर्ड',
    stats_avg_temp: 'औसत तापमान',
    stats_unique_species: 'विशिष्ट प्रजातियाँ',
    stats_avg_salinity: 'औसत लवणता',
    trends_title: 'महासागरीय रुझान',
    trends_desc: 'मासिक औसत तापमान और लवणता।',
    dataset_dashboard: 'डेटासेट डैशबोर्ड',
    upload_your_own: 'अपना डेटासेट अपलोड करें',
    upload_desc: 'Google Sheets से CSV अपलोड करें और एक्सप्लोर करें।',
    go_to_dataset: 'डेटासेट डैशबोर्ड पर जाएं',
    language: 'भाषा',
  },
  ml: {
    app_name: 'ഫ്ലോട്ട്‌ചാറ്റ് AI',
    hero_title: 'എല്ലാവർക്കും സംഭാഷണ AI',
    hero_desc: 'സ്വാഭാവികമായി ചാറ്റ് ചെയ്ത് സഹായകരമായ ഉത്തരങ്ങൾ നേടുക.',
    whatsapp_quick: 'വാട്ട്സ്ആപ്പ് വഴി ക്വിക്ക് ആക്‌സസ്',
    ai_chat_assistant: 'AI ചാറ്റ് അസിസ്റ്റന്റ്',
    ask_anything: 'എന്നോട് എന്തും ചോദിക്കുക',
    guest_limited: 'അതിഥികൾക്ക് പരിമിത സവിശേഷതകൾ. പൂർണ്ണ ആക്സസിന് ലോഗിൻ ചെയ്യുക.',
    dashboard_title: 'ഐക്യ ആനലിറ്റിക്‌സ് ഡാഷ്ബോർഡ്',
    date_label_all: 'എല്ലാ ഡേറ്റാ തരം',
    stats_total_records: 'ആകെ റെക്കോർഡുകൾ',
    stats_avg_temp: 'ശരാശരി താപനില',
    stats_unique_species: 'വ്യത്യസ്ത സ്പീഷീസ്',
    stats_avg_salinity: 'ശരാശരി ഉപ്പുതനം',
    trends_title: 'സമുദ്ര പ്രവണതകൾ',
    trends_desc: 'മാസാന്തര ശരാശരി താപനിലയും ഉപ്പുതനവും.',
    dataset_dashboard: 'ഡാറ്റാസെറ്റ് ഡാഷ്ബോർഡ്',
    upload_your_own: 'നിങ്ങളുടെ ഡാറ്റാസെറ്റ് അപ്‌ലോഡ് ചെയ്യുക',
    upload_desc: 'ഗൂഗിൾ ഷീറ്റ്സിൽ നിന്ന് CSV അപ്‌ലോഡ് ചെയ്യുക.',
    go_to_dataset: 'ഡാറ്റാസെറ്റ് ഡാഷ്ബോർഡിലേക്ക് പോകുക',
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


