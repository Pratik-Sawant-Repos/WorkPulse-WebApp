import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    translation: {
      section: {
        main: 'Main',
        workforce: 'Workforce',
        admin: 'Administration',
        account: 'Account',
      },
      nav: {
        dashboard: 'Dashboard',
        attendance: 'Attendance',
        leave: 'Leave',
        dwr: 'Work Reports',
        employees: 'Employees',
        payroll: 'Payroll',
        reports: 'Reports',
        devices: 'Devices',
        holidays: 'Holidays',
        organizations: 'Organizations',
        profile: 'My Profile',
        settings: 'Settings',
        notifications: 'Notifications',
      },
    },
  },
  hi: {
    translation: {
      section: { main: 'मुख्य', workforce: 'कर्मचारी वर्ग', admin: 'प्रशासन', account: 'खाता' },
      nav: {
        dashboard: 'डैशबोर्ड',
        attendance: 'उपस्थिति',
        leave: 'छुट्टी',
        dwr: 'कार्य रिपोर्ट',
        employees: 'कर्मचारी',
        payroll: 'वेतन',
        reports: 'रिपोर्ट',
        devices: 'डिवाइस',
        holidays: 'छुट्टियाँ',
        organizations: 'संगठन',
        profile: 'मेरी प्रोफ़ाइल',
        settings: 'सेटिंग्स',
        notifications: 'सूचनाएँ',
      },
    },
  },
}

void i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('workpulse-lang') ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})
i18n.on('languageChanged', (l) => {
  try {
    localStorage.setItem('workpulse-lang', l)
  } catch {
    /* storage unavailable */
  }
})

export default i18n
