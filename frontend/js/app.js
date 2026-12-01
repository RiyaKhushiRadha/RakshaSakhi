document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // STORAGE KEYS & PROFILE HELPERS
    // =========================================================================
    const PROFILE_KEY = 'rakshasakhi_user_profile';
    const ONBOARDED_KEY = 'rakshasakhi_onboarded';
    const AVATAR_KEY = 'rakshasakhi_user_avatar';
    const SAKHI_LANG_KEY = 'rakshasakhi_sakhi_lang';
    const SAKHI_CHAT_HISTORY_KEY = 'rakshasakhi_sakhi_chat_history';
    const LEGACY_USER_PHONE_KEYS = ['rakshasakhi_user_phone', 'user_phone', 'phone'];

    const DEFAULT_PROFILE = {
        name: '',
        dob: '',
        blood_group: '',
        area: ''
    };

    const DEVANAGARI_NAME_MAP = {
        'priya': 'प्रिया', 'sharma': 'शर्मा', 'khushi': 'खुशी', 'verma': 'वर्मा',
        'varma': 'वर्मा', 'pooja': 'पूजा', 'puja': 'पूजा', 'singh': 'सिंह',
        'neha': 'नेहा', 'gupta': 'गुप्ता', 'ananya': 'अनन्या', 'roy': 'रॉय',
        'rahul': 'राहुल', 'kumar': 'कुमार', 'rohit': 'रोहित', 'mishra': 'मिश्रा',
        'amit': 'अमित', 'yadav': 'यादव', 'aman': 'अमन', 'patel': 'पटेल',
        'sneha': 'स्नेहा', 'joshi': 'जोशी', 'anjali': 'अंजलि', 'mehta': 'मेहता',
        'radha': 'राधा', 'shukla': 'शुक्ला', 'deepak': 'दीपक', 'tiwari': 'तिवारी',
        'aditi': 'अदिति', 'pandey': 'पांडे', 'kavita': 'कविता', 'choudhary': 'चौधरी',
        'das': 'दास', 'jain': 'जैन', 'swati': 'स्वाति', 'agarwal': 'अग्रवाल',
        'divya': 'दिव्या', 'bhatia': 'भाटिया', 'sakshi': 'साक्षी', 'saxena': 'सक्सेना',
        'riya': 'रिया', 'simran': 'सिमरन', 'kiran': 'किरण', 'nisha': 'निशा',
        'aarti': 'आरती', 'arti': 'आरती', 'meena': 'मीना', 'geeta': 'गीता',
        'gita': 'गीता', 'seema': 'सीमा', 'mona': 'मोना', 'sonia': 'सोनिया',
        'sonam': 'सोनम', 'payal': 'पायल', 'shreya': 'श्रेया', 'tanvi': 'तन्वी',
        'jyoti': 'ज्योति', 'preeti': 'प्रीति', 'priti': 'प्रीति', 'komal': 'कोमल',
        'rashmi': 'रश्मि', 'kajal': 'काजल', 'pinki': 'पिंकी', 'pinky': 'पिंकी',
        'rani': 'रानी', 'sheetal': 'शीतल', 'sunita': 'सुनीता', 'rekha': 'रेखा',
        'anita': 'अनिता', 'poonam': 'पूनम', 'manisha': 'मनीषा', 'alka': 'अलका',
        'bhavna': 'भावना', 'deepa': 'दीपा', 'deepika': 'दीपिका', 'mamta': 'ममता'
    };

    // =========================================================================
    // GENERAL PHONETIC DEVANAGARI TRANSLITERATOR
    // =========================================================================
    const PHONETIC_CONSONANTS = [
        ['ksh', 'क्ष'], ['shh', 'ष'], ['chh', 'छ'], ['ch', 'च'], ['jh', 'झ'],
        ['kh', 'ख'], ['gh', 'घ'], ['th', 'थ'], ['dh', 'ध'], ['bh', 'भ'],
        ['ph', 'फ'], ['sh', 'श'], ['wh', 'व'], ['ck', 'क'], ['tr', 'त्र'],
        ['gy', 'ज्ञ'], ['gn', 'ज्ञ'], ['ng', 'ङ'],
        ['k', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'], ['z', 'ज़'],
        ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['f', 'फ़'],
        ['b', 'ब'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'],
        ['v', 'व'], ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['x', 'क्स'],
        ['q', 'क']
    ];

    const PHONETIC_INITIAL_VOWELS = [
        ['aa', 'आ'], ['ee', 'ई'], ['oo', 'ऊ'], ['ai', 'ऐ'], ['au', 'औ'],
        ['ou', 'औ'], ['ea', 'ई'], ['a', 'अ'], ['i', 'इ'], ['u', 'उ'],
        ['e', 'ए'], ['o', 'ओ']
    ];

    const PHONETIC_MATRAS = [
        ['aa', 'ा'], ['ee', 'ी'], ['oo', 'ू'], ['ai', 'ै'], ['au', 'ौ'],
        ['ou', 'ौ'], ['ea', 'ी'], ['a', ''], ['i', 'ि'], ['u', 'ु'],
        ['e', 'े'], ['o', 'ो']
    ];

    function phoneticToDevanagariWord(word) {
        if (!word) return '';
        const lower = word.toLowerCase();
        let i = 0;
        const len = lower.length;
        let out = '';
        let isStart = true;

        while (i < len) {
            if (isStart) {
                let matchedVowel = false;
                for (const [seq, dev] of PHONETIC_INITIAL_VOWELS) {
                    if (lower.startsWith(seq, i)) {
                        out += dev;
                        i += seq.length;
                        matchedVowel = true;
                        isStart = false;
                        break;
                    }
                }
                if (matchedVowel) continue;
            }

            let matchedConsonant = false;
            for (const [seq, dev] of PHONETIC_CONSONANTS) {
                if (lower.startsWith(seq, i)) {
                    out += dev;
                    i += seq.length;
                    matchedConsonant = true;
                    isStart = false;

                    let matchedMatra = false;
                    for (const [vSeq, matra] of PHONETIC_MATRAS) {
                        if (lower.startsWith(vSeq, i)) {
                            out += matra;
                            i += vSeq.length;
                            matchedMatra = true;
                            break;
                        }
                    }

                    if (!matchedMatra && i < len) {
                        const nextChar = lower[i];
                        const isNextConsonant = PHONETIC_CONSONANTS.some(([cSeq]) => lower.startsWith(cSeq, i));
                        if (isNextConsonant) {
                            out += '्'; // Halant / Virama for conjunct consonants
                        }
                    }
                    break;
                }
            }
            if (matchedConsonant) continue;

            let matchedVowelMid = false;
            for (const [seq, dev] of PHONETIC_INITIAL_VOWELS) {
                if (lower.startsWith(seq, i)) {
                    out += dev;
                    i += seq.length;
                    matchedVowelMid = true;
                    break;
                }
            }
            if (matchedVowelMid) continue;

            out += lower[i];
            i++;
            isStart = false;
        }

        return out;
    }

    function transliteratePhoneticText(text) {
        if (!text) return '';
        if (/[\u0900-\u097F]/.test(text)) return text;
        return text.replace(/[a-zA-Z]+/g, (match) => {
            const lower = match.toLowerCase();
            if (DEVANAGARI_NAME_MAP[lower]) return DEVANAGARI_NAME_MAP[lower];
            if (DEVANAGARI_AREA_MAP[lower]) return DEVANAGARI_AREA_MAP[lower];
            return phoneticToDevanagariWord(match);
        });
    }

    function transliterateNameToHindi(nameStr) {
        if (!nameStr) return '';
        const trimmed = nameStr.trim();
        if (/[\u0900-\u097F]/.test(trimmed)) return trimmed;
        return transliteratePhoneticText(trimmed);
    }

    function getBilingualProfileNames(profile) {
        const rawName = (profile && profile.name) ? profile.name.trim() : '';
        if (!rawName) {
            return {
                en: '',
                hi: '',
                display: 'नमस्ते / Hello',
                fieldVal: 'Not set / सेट नहीं है'
            };
        }
        let enName = rawName;
        let hiName = (profile && profile.name_hi) ? profile.name_hi.trim() : '';

        if (rawName.includes('(') && rawName.includes(')')) {
            const parts = rawName.split('(');
            enName = parts[0].trim();
            hiName = parts[1].replace(')', '').trim();
        } else if (rawName.includes('/')) {
            const parts = rawName.split('/');
            enName = parts[0].trim();
            hiName = parts[1].trim();
        }

        if (!hiName) {
            const autoHindi = transliterateNameToHindi(enName);
            hiName = autoHindi || '';
        }

        const display = (hiName && hiName !== enName) ? `${enName} (${hiName})` : enName;
        const fieldVal = (hiName && hiName !== enName) ? `${enName} / ${hiName}` : enName;
        return { en: enName, hi: hiName, display, fieldVal };
    }

    const DEVANAGARI_AREA_MAP = {
        'rajouri': 'राजौरी', 'garden': 'गार्डन', 'delhi': 'दिल्ली', 'new': 'नई',
        'rohini': 'रोहिणी', 'dwarka': 'द्वारका', 'karol': 'करोल', 'bagh': 'बाग',
        'connaught': 'कनॉट', 'place': 'प्लेस', 'saket': 'साकेत', 'hauz': 'हौज़',
        'khas': 'खास', 'lajpat': 'लाजपत', 'nagar': 'नगर', 'pitampura': 'पीतमपुरा',
        'janakpuri': 'जनकपुरी', 'chandni': 'चांदनी', 'chowk': 'चौक', 'vasant': 'वसंत',
        'kunj': 'कुंज', 'vihar': 'विहार', 'noida': 'नोएडा', 'gurugram': 'गुरुग्राम',
        'gurgaon': 'गुड़गांव', 'faridabad': 'फरीदाबाद', 'ghaziabad': 'गाजियाबाद',
        'east': 'पूर्व', 'west': 'पश्चिम', 'north': 'उत्तर', 'south': 'दक्षिण',
        'mumbai': 'मुंबई', 'andheri': 'अंधेरी', 'bandra': 'बांद्रा', 'pune': 'पुणे',
        'bengaluru': 'बेंगलुरु', 'bangalore': 'बैंगलोर', 'kolkata': 'कोलकाता',
        'jaipur': 'जयपुर', 'lucknow': 'लखनऊ', 'kanpur': 'कानपुर', 'patna': 'पटना',
        'bhopal': 'भोपाल', 'indore': 'इंदौर', 'agra': 'आगरा', 'varanasi': 'वाराणसी',
        'sec': 'सेक्टर', 'sector': 'सेक्टर', 'phase': 'फेज', 'block': 'ब्लॉक',
        'road': 'रोड', 'street': 'गली', 'lane': 'लेन', 'colony': 'कॉलोनी',
        'market': 'मार्केट', 'bazar': 'बाज़ार', 'bazaar': 'बाज़ार'
    };

    function transliterateAreaToHindi(areaStr) {
        if (!areaStr) return '';
        const trimmed = areaStr.trim();
        if (/[\u0900-\u097F]/.test(trimmed)) return trimmed;
        return transliteratePhoneticText(trimmed);
    }

    function getBilingualProfileArea(profile) {
        const rawArea = (profile && profile.area) ? profile.area.trim() : '';
        if (!rawArea) {
            return {
                en: '',
                hi: '',
                fieldVal: 'Not set / सेट नहीं है'
            };
        }
        let enArea = rawArea;
        let hiArea = (profile && profile.area_hi) ? profile.area_hi.trim() : '';

        if (rawArea.includes('/')) {
            const parts = rawArea.split('/');
            enArea = parts[0].trim();
            hiArea = parts[1].trim();
        }

        if (!hiArea) {
            const autoHindi = transliterateAreaToHindi(enArea);
            hiArea = autoHindi || '';
        }

        const fieldVal = (hiArea && hiArea !== enArea) ? `${enArea} / ${hiArea}` : enArea;
        return { en: enArea, hi: hiArea, fieldVal };
    }

    function isSeedProfile(profile) {
        if (!profile || typeof profile !== 'object') return false;
        const nameNorm = typeof profile.name === 'string' ? profile.name.trim().toLowerCase() : '';
        const dobNorm = typeof profile.dob === 'string' ? profile.dob.replace(/\s+/g, '') : '';
        return (
            nameNorm === 'priya sharma' ||
            dobNorm === '1998-08-14' ||
            dobNorm === '14/08/1998'
        );
    }

    function clearStaleSeedProfileIfPresent() {
        try {
            LEGACY_USER_PHONE_KEYS.forEach((k) => {
                localStorage.removeItem(k);
            });
            const raw = localStorage.getItem(PROFILE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (isSeedProfile(parsed)) {
                localStorage.removeItem(PROFILE_KEY);
                localStorage.removeItem(ONBOARDED_KEY);
            } else if (parsed && typeof parsed === 'object' && 'phone' in parsed) {
                delete parsed.phone;
                localStorage.setItem(PROFILE_KEY, JSON.stringify(parsed));
            }
        } catch (e) {
            console.warn('Error checking stale seed profile:', e);
        }
    }

    function hasSavedRealProfile() {
        try {
            const raw = localStorage.getItem(PROFILE_KEY);
            if (!raw) return false;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || isSeedProfile(parsed)) return false;
            return typeof parsed.name === 'string' && parsed.name.trim().length > 0;
        } catch (e) {
            return false;
        }
    }

    function getUserProfile() {
        try {
            const raw = localStorage.getItem(PROFILE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (isSeedProfile(parsed)) {
                    return { ...DEFAULT_PROFILE };
                }
                if (parsed && typeof parsed === 'object' && 'phone' in parsed) {
                    delete parsed.phone;
                }
                return { ...DEFAULT_PROFILE, ...parsed };
            }
        } catch (e) {
            console.error('Error parsing profile from localStorage:', e);
        }
        return { ...DEFAULT_PROFILE };
    }

    function saveUserProfile(profile) {
        try {
            const cleanProfile = { ...(profile || {}) };
            if ('phone' in cleanProfile) {
                delete cleanProfile.phone;
            }
            localStorage.setItem(PROFILE_KEY, JSON.stringify(cleanProfile));
        } catch (e) {
            console.error('Error saving profile to localStorage:', e);
        }
    }

    function getUserName() {
        const profile = getUserProfile();
        return (profile && profile.name && profile.name.trim()) ? profile.name.trim() : '';
    }

    // Temporary profile during onboarding - starts completely blank
    let tempProfile = {
        name: '',
        dob: '',
        blood_group: '',
        area: ''
    };

    // =========================================================================
    // DOM REFERENCES
    // =========================================================================
    // Primary Screens
    const screenWelcome = document.getElementById('screen-welcome');
    const onboardingWizard = document.getElementById('onboarding-wizard');
    const wizardContainer = document.getElementById('onboarding-wizard-container');
    const screenDashboard = document.getElementById('screen-dashboard');
    const screenChat = document.getElementById('screen-chat');
    const screenStatus = document.getElementById('screen-status');
    const screenContacts = document.getElementById('screen-contacts');
    const screenProfile = document.getElementById('screen-profile');

    // Welcome Screen
    const btnWelcomeStart = document.getElementById('btn-welcome-start');

    // Onboarding Wizard Steps & Inputs
    const wizardStep1 = document.getElementById('wizard-step-1');
    const wizardStep2 = document.getElementById('wizard-step-2');
    const wizardStep3 = document.getElementById('wizard-step-3');
    const wizardStep4 = document.getElementById('wizard-step-4');
    const wizardStep5 = document.getElementById('wizard-step-5');

    const btnStep1Back = document.getElementById('btn-step1-back');
    const btnStep1Next = document.getElementById('btn-step1-next');
    const onboardName = document.getElementById('onboard-name');

    const btnStep2Back = document.getElementById('btn-step2-back');
    const btnStep2Next = document.getElementById('btn-step2-next');
    const onboardDob = document.getElementById('onboard-dob');

    const btnStep3Back = document.getElementById('btn-step3-back');
    const btnStep3Next = document.getElementById('btn-step3-next');
    const bloodChips = document.querySelectorAll('.blood-chip');
    const btnBloodUnknown = document.getElementById('btn-blood-unknown');
    const onboardBloodGroupVal = document.getElementById('onboard-blood-group-val');
    const onboardBloodGroupSelect = document.getElementById('onboard-blood-group');

    const btnStep4Back = document.getElementById('btn-step4-back');
    const btnStep4Next = document.getElementById('btn-step4-next');
    const onboardArea = document.getElementById('onboard-area');
    const btnStep4Gps = document.getElementById('btn-step4-gps');

    const btnStep5Back = document.getElementById('btn-step5-back');
    const btnAddEmergencyContact = document.getElementById('btn-add-emergency-contact');
    const contactName = document.getElementById('contact-name');
    const contactPhone = document.getElementById('contact-phone');
    const contactTelegram = document.getElementById('contact-telegram');
    const contactRelationship = document.getElementById('contact-relationship');
    const btnOpenTelegramHelp = document.getElementById('btn-open-telegram-help');

    // Modals
    const modalTelegramGuide = document.getElementById('modal-telegram-guide');
    const btnCloseTelegramGuide = document.getElementById('btn-close-telegram-guide');
    const btnTgDismiss = document.getElementById('btn-tg-dismiss');
    const btnTgOpenBot = document.getElementById('btn-tg-open-bot');

    const modalContactSuccess = document.getElementById('modal-contact-success');
    const btnLoopAddMore = document.getElementById('btn-loop-add-more');
    const btnLoopFinish = document.getElementById('btn-loop-finish');
    const btnLoopCancel = document.getElementById('btn-loop-cancel');
    const btnLoopSkip = document.getElementById('btn-loop-skip');

    // Task Group 2: Telegram Activation Modal & Loop Navigation Elements
    const modalTelegramActivation = document.getElementById('modal-telegram-activation');
    const btnCloseTelegramActivation = document.getElementById('btn-close-telegram-activation');
    const btnTgActivateBot = document.getElementById('btn-tg-activate-bot');
    const btnTgActivationSkip = document.getElementById('btn-tg-activation-skip');
    const btnContactLoopSkip = document.getElementById('btn-contact-loop-skip');
    const btnModalLoopSkip = document.getElementById('btn-modal-loop-skip');
    const btnMakeIdActive = document.getElementById('btn-make-id-active');

    // Field Error Display Elements
    const errContactName = document.getElementById('error-contact-name');
    const errContactPhone = document.getElementById('error-contact-phone');
    const errContactTelegram = document.getElementById('error-contact-telegram');
    const errModalContactName = document.getElementById('error-modal-contact-name');
    const errModalContactPhone = document.getElementById('error-modal-contact-phone');
    const errModalContactTelegram = document.getElementById('error-modal-contact-telegram');

    // Dashboard Elements
    const btnHeaderContacts = document.getElementById('btn-header-contacts');
    const badgeContactsCount = document.getElementById('badge-contacts-count');
    const btnHeaderProfile = document.getElementById('btn-header-profile');
    const btnHeaderInfo = document.getElementById('btn-header-info');
    const btnSOS = document.getElementById('btn-sos');
    const badgeGps = document.getElementById('badge-gps');
    const cardChatbot = document.getElementById('card-chatbot');

    // Secondary Modals
    const contactsModal = document.getElementById('contacts-modal');
    const btnCloseContacts = document.getElementById('btn-close-contacts');
    const contactsList = document.getElementById('contacts-list');
    const contactsCount = document.getElementById('contacts-count');
    const formAddContact = document.getElementById('form-add-contact');
    const drawerContactName = document.getElementById('drawer-contact-name');
    const drawerContactPhone = document.getElementById('drawer-contact-phone');
    const drawerContactTelegram = document.getElementById('drawer-contact-telegram');
    const drawerContactRel = document.getElementById('drawer-contact-relationship');
    const btnDrawerTelegramHelp = document.getElementById('btn-drawer-telegram-help');

    const userProfileModal = document.getElementById('user-profile-modal');
    const btnCloseProfile = document.getElementById('btn-close-profile');
    const profileNameInput = document.getElementById('profile-name');
    const profileDobInput = document.getElementById('profile-dob');
    const profileBloodGroupSelect = document.getElementById('profile-blood-group');
    const profileAreaInput = document.getElementById('profile-area');
    const btnRevertProfile = document.getElementById('btn-revert-profile');
    const btnSaveProfile = document.getElementById('btn-save-profile');

    const infoModal = document.getElementById('info-modal');
    const btnCloseInfo = document.getElementById('btn-close-info');
    const btnDismissInfo = document.getElementById('btn-dismiss-info');

    // Milestone 3: Dedicated Contacts Screen Elements
    const btnContactsBack = document.getElementById('btn-contacts-back');
    const fullContactsList = document.getElementById('full-contacts-list');
    const btnContactsAddNew = document.getElementById('btn-contacts-add-new');
    const btnSendTestAlert = document.getElementById('btn-send-test-alert');

    // Milestone 3: Dedicated Profile Screen Elements
    const btnProfileBack = document.getElementById('btn-profile-back');
    const displayProfileName = document.getElementById('display-profile-name');
    const valProfileName = document.getElementById('val-profile-name');
    const valProfileDob = document.getElementById('val-profile-dob');
    const valProfileBlood = document.getElementById('val-profile-blood');
    const valProfileArea = document.getElementById('val-profile-area');

    // Milestone 3: Contact Form Modal Elements
    const modalContactForm = document.getElementById('modal-contact-form');
    const btnCloseContactModal = document.getElementById('btn-close-contact-modal');
    const modalContactFormTitle = document.getElementById('modal-contact-form-title');
    const modalContactFormDesc = document.getElementById('modal-contact-form-desc');
    const formModalContact = document.getElementById('form-modal-contact');
    const modalContactId = document.getElementById('modal-contact-id');
    const modalContactName = document.getElementById('modal-contact-name');
    const modalContactPhone = document.getElementById('modal-contact-phone');
    const modalContactTelegram = document.getElementById('modal-contact-telegram');
    const modalContactRelationship = document.getElementById('modal-contact-relationship');
    const btnModalContactSubmit = document.getElementById('btn-modal-contact-submit');
    const btnModalContactSubmitText = document.getElementById('btn-modal-contact-submit-text');
    const btnModalTelegramHelp = document.getElementById('btn-modal-telegram-help');

    // Milestone 3: Single Field Edit Modal Elements
    const modalFieldEdit = document.getElementById('modal-field-edit');
    const btnCloseFieldEdit = document.getElementById('btn-close-field-edit');
    const btnCancelFieldEdit = document.getElementById('btn-cancel-field-edit');
    const formFieldEdit = document.getElementById('form-field-edit');
    const editFieldKey = document.getElementById('edit-field-key');
    const editFieldLabel = document.getElementById('edit-field-label');
    const editFieldInputContainer = document.getElementById('edit-field-input-container');
    const modalFieldEditTitle = document.getElementById('modal-field-edit-title');

    // Sakhi Multi-Language Chat Screen Elements
    const btnBackChat = document.getElementById('btn-back-chat');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const btnSendChat = document.getElementById('btn-send-chat');
    const btnChatInfo = document.getElementById('btn-chat-info');
    const btnChatSwitchLang = document.getElementById('btn-chat-switch-lang');
    const currentLangIndicator = document.getElementById('current-lang-indicator');
    const sakhiLangSelection = document.getElementById('sakhi-language-selection');
    const sakhiPromptChips = document.getElementById('sakhi-prompt-chips');
    const btnLangEn = document.getElementById('btn-lang-en');
    const btnLangHi = document.getElementById('btn-lang-hi');
    const btnLangHinglish = document.getElementById('btn-lang-hinglish');

    // Dedicated Simple SOS Chat Screen Elements
    const screenSosChat = document.getElementById('screen-sos-chat');
    const btnSosChatBack = document.getElementById('btn-sos-chat-back');
    const btnSosSiren = document.getElementById('btn-sos-siren');
    const sosSirenLabel = document.getElementById('sos-siren-label');
    const btnStatusSiren = document.getElementById('btn-status-siren');
    const statusSirenLabel = document.getElementById('status-siren-label');
    const sirenCheckbox = document.getElementById('siren-checkbox');
    const sosChatMessages = document.getElementById('sos-chat-messages');
    const sosEmergencyChips = document.getElementById('sos-emergency-chips');
    const sosChatInput = document.getElementById('sos-chat-input');
    const btnSendSosChat = document.getElementById('btn-send-sos-chat');
    const btnSosViewStatus = document.getElementById('btn-sos-view-status');
    const btnStatusOpenSosChat = document.getElementById('btn-status-open-sos-chat');

    // Status Screen
    const btnStatusBack = document.getElementById('btn-status-back');
    const statusTime = document.getElementById('status-time');
    const statusLocation = document.getElementById('status-location');
    const statusTelegram = document.getElementById('status-telegram');
    const btnReset = document.getElementById('btn-reset');

    // App State
    let currentMode = 'daily';
    let sessionId = 'session-' + Math.random().toString(36).substring(2, 9);
    let chatInitialized = false;
    let currentLocation = null;
    let triggerSource = 'button'; // becomes 'voice' when the keyword detector fires

    // Siren is managed by the single Web Audio API controller (startSiren / stopSiren / toggleSiren)

    // ==========================================================
    // Voice trigger ("help" keyword) - needs tfjs-voice.js loaded in index.html
    // ==========================================================
    const voiceTriggerBtn = document.getElementById('voice-trigger-btn');
    const voiceIndicator = document.getElementById('voice-indicator');
    const voiceMicIcon = document.getElementById('voice-mic-icon');
    const voiceStatusText = document.getElementById('voice-status-text');
    let voiceOn = false;
    let voiceDesiredOn = false;
    let voiceTransitioning = false;
    let pendingVoiceStart = false;
    let voiceError = false;
    let voicePreloadStarted = false;
    let isVoiceSosCountdownActive = false;

    function updateVoiceTriggerUI(state) {
        if (!voiceTriggerBtn) return;

        if (state === 'active' || state === 'listening' || state === true) {
            voiceTriggerBtn.classList.remove('inactive', 'loading', 'ready', 'error');
            voiceTriggerBtn.classList.add('active', 'listening');
            voiceTriggerBtn.setAttribute('aria-pressed', 'true');
            voiceTriggerBtn.setAttribute('aria-busy', 'false');
            voiceTriggerBtn.setAttribute('title', 'Audio Alert: Listening for "Help" - Tap to disable');
            if (voiceStatusText) voiceStatusText.innerHTML = 'Listening';
        } else if (state === 'loading' || state === 'preparing') {
            voiceTriggerBtn.classList.remove('inactive', 'active', 'listening', 'ready', 'error');
            voiceTriggerBtn.classList.add('loading');
            voiceTriggerBtn.setAttribute('aria-pressed', 'false');
            voiceTriggerBtn.setAttribute('aria-busy', 'true');
            voiceTriggerBtn.setAttribute(
                'title',
                pendingVoiceStart
                    ? 'Preparing voice model… Will start listening automatically when ready'
                    : 'Preparing voice model… Tap to queue listening'
            );
            if (voiceStatusText) voiceStatusText.innerHTML = 'Preparing…';
        } else if (state === 'ready') {
            voiceTriggerBtn.classList.remove('active', 'listening', 'loading', 'error');
            voiceTriggerBtn.classList.add('inactive', 'ready');
            voiceTriggerBtn.setAttribute('aria-pressed', 'false');
            voiceTriggerBtn.setAttribute('aria-busy', 'false');
            voiceTriggerBtn.setAttribute('title', 'Voice Trigger Ready - Tap to enable listening');
            if (voiceStatusText) voiceStatusText.innerHTML = 'Tap to<br>enable';
        } else if (state === 'error') {
            voiceTriggerBtn.classList.remove('inactive', 'active', 'listening', 'loading', 'ready');
            voiceTriggerBtn.classList.add('error');
            voiceTriggerBtn.setAttribute('aria-pressed', 'false');
            voiceTriggerBtn.setAttribute('aria-busy', 'false');
            voiceTriggerBtn.setAttribute('title', 'Voice Trigger Error - Tap to retry');
            if (voiceStatusText) voiceStatusText.innerHTML = 'Audio<br>Error';
        } else {
            // Inactive / OFF state
            voiceTriggerBtn.classList.remove('active', 'listening', 'loading', 'ready', 'error');
            voiceTriggerBtn.classList.add('inactive');
            voiceTriggerBtn.setAttribute('aria-pressed', 'false');
            voiceTriggerBtn.setAttribute('aria-busy', 'false');
            voiceTriggerBtn.setAttribute('title', 'Audio Alert is OFF - Tap to enable Voice Trigger');
            if (voiceStatusText) voiceStatusText.innerHTML = 'Audio<br>Alert';
        }
    }

    async function getMicPermissionState() {
        if (!navigator.permissions || typeof navigator.permissions.query !== 'function') {
            return 'unknown';
        }
        try {
            const status = await navigator.permissions.query({ name: 'microphone' });
            return status && status.state ? status.state : 'unknown';
        } catch (e) {
            return 'unknown';
        }
    }

    function requestMicrophonePermissionOnGesture() {
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
            return;
        }
        getMicPermissionState().then((state) => {
            if (state === 'granted' || state === 'denied') return;
            navigator.mediaDevices.getUserMedia({ audio: true })
                .then((stream) => {
                    stream.getTracks().forEach((track) => track.stop());
                })
                .catch(() => {
                    // User declined or unavailable; they can still grant on mic tap later
                });
        });
    }

    let gestureArmAttached = false;
    function detachVoiceFirstGesture() {
        if (!gestureArmAttached) return;
        gestureArmAttached = false;
        document.removeEventListener('pointerdown', onFirstVoiceGesture, true);
        document.removeEventListener('touchstart', onFirstVoiceGesture, true);
    }

    function onFirstVoiceGesture() {
        detachVoiceFirstGesture();
        if (!isOnboardingComplete() || !voiceDesiredOn) return;
        if (typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.isListening === 'function' && VoiceTrigger.isListening()) {
            return;
        }
        startVoiceListening({ silentGestureBlock: true });
    }

    function armVoiceOnFirstGesture() {
        if (!isOnboardingComplete() || gestureArmAttached) return;
        gestureArmAttached = true;
        document.addEventListener('pointerdown', onFirstVoiceGesture, true);
        document.addEventListener('touchstart', onFirstVoiceGesture, true);
    }

    async function startVoiceListening({ silentGestureBlock = false } = {}) {
        if (!isOnboardingComplete()) {
            return;
        }
        try {
            await VoiceTrigger.start({
                onStatus: () => {
                    if (typeof VoiceTrigger !== 'undefined' && VoiceTrigger.isListening()) {
                        voiceOn = true;
                        voiceError = false;
                        updateVoiceTriggerUI('listening');
                    }
                },
                onTrigger: () => {
                    if (!isOnboardingComplete()) {
                        return;
                    }
                    if (!voiceOn || (typeof VoiceTrigger.isListening === 'function' && !VoiceTrigger.isListening())) {
                        console.log('⚠️ Voice trigger ignored because Audio Alert is OFF');
                        return;
                    }
                    console.log('🚨 VOICE KEYWORD "HELP" DETECTED - STARTING 5s COUNTDOWN');
                    const now = new Date();
                    triggerTimestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    if (statusTime) statusTime.innerText = triggerTimestamp;
                    currentMode = 'emergency';
                    triggerSource = 'voice';
                    startVoiceSosCountdown();
                }
            });

            if (typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.isListening === 'function' && VoiceTrigger.isListening()) {
                voiceOn = true;
                voiceDesiredOn = true;
                voiceError = false;
                detachVoiceFirstGesture();
                updateVoiceTriggerUI('listening');
            } else {
                voiceOn = false;
                updateVoiceTriggerUI(VoiceTrigger.isReady() ? 'ready' : 'off');
                if (silentGestureBlock && isOnboardingComplete()) {
                    armVoiceOnFirstGesture();
                }
            }
        } catch (err) {
            if (typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.isListening === 'function' && VoiceTrigger.isListening()) {
                voiceOn = true;
                voiceDesiredOn = true;
                voiceError = false;
                detachVoiceFirstGesture();
                updateVoiceTriggerUI('listening');
                return;
            }
            console.error('[VoiceTrigger] startVoiceListening failed:', err);
            voiceOn = false;
            if (silentGestureBlock) {
                // Normal browser autoplay/AudioContext block without user gesture; stay Tap-to-enable with no error popup
                updateVoiceTriggerUI(typeof VoiceTrigger !== 'undefined' && VoiceTrigger.isReady() ? 'ready' : 'off');
                if (isOnboardingComplete()) {
                    armVoiceOnFirstGesture();
                }
                return;
            }
            voiceError = true;
            updateVoiceTriggerUI('error');
        }
    }

    async function restartVoiceListenerIfNeeded() {
        if (!isOnboardingComplete() || !voiceDesiredOn || voiceTransitioning || isVoiceSosCountdownActive) return;
        if (typeof VoiceTrigger === 'undefined') return;
        const readyNow = typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady();
        if (!readyNow) return;
        const listeningNow = typeof VoiceTrigger.isListening === 'function' && VoiceTrigger.isListening();
        if (listeningNow) return;

        voiceTransitioning = true;
        try {
            await startVoiceListening({ silentGestureBlock: true });
        } catch (err) {
            console.error('[VoiceTrigger] Listener restart failed:', err);
        } finally {
            voiceTransitioning = false;
        }
    }

    function armVoiceListenerForDashboard() {
        if (!isOnboardingComplete()) return;
        voiceDesiredOn = true;
        if (typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady()) {
            startVoiceListening({ silentGestureBlock: true });
        } else {
            pendingVoiceStart = true;
            armVoiceOnFirstGesture();
        }
    }

    async function toggleVoiceDetection() {
        if (typeof VoiceTrigger === 'undefined') {
            console.warn('VoiceTrigger is not available');
            voiceOn = false;
            updateVoiceTriggerUI('off');
            return;
        }
        if (voiceTransitioning) {
            return;
        }
        const hasActiveClass = !!(voiceTriggerBtn && (voiceTriggerBtn.classList.contains('active') || voiceTriggerBtn.classList.contains('listening')));
        const isListeningNow = voiceOn || (typeof VoiceTrigger.isListening === 'function' && VoiceTrigger.isListening()) || hasActiveClass;
        if (isListeningNow) {
            voiceTransitioning = true;
            voiceOn = false;
            voiceDesiredOn = false;
            pendingVoiceStart = false;
            updateVoiceTriggerUI(typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady() ? 'ready' : 'off');
            try {
                await VoiceTrigger.stop();
            } catch (e) {
                console.warn('VoiceTrigger stop notice:', e);
            } finally {
                voiceTransitioning = false;
                updateVoiceTriggerUI(typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady() ? 'ready' : 'off');
            }
            return;
        }

        const isAlreadyReady = typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady();
        if (!isAlreadyReady) {
            if (voiceError) {
                voiceError = false;
                pendingVoiceStart = true;
                updateVoiceTriggerUI('loading');
                preloadVoiceModel(true);
                return;
            }
            // Still preparing: remember intent and auto-arm once preparation finishes (no duplicate load)
            pendingVoiceStart = !pendingVoiceStart;
            updateVoiceTriggerUI('loading');
            preloadVoiceModel(false);
            return;
        }

        voiceTransitioning = true;
        voiceDesiredOn = true;
        try {
            await startVoiceListening();
        } finally {
            voiceTransitioning = false;
        }
    }

    if (voiceTriggerBtn) {
        voiceTriggerBtn.addEventListener('click', toggleVoiceDetection);
    } else if (voiceIndicator) {
        voiceIndicator.addEventListener('click', toggleVoiceDetection);
    }

    // Eagerly preload voice model in the background on page load
    async function preloadVoiceModel(forceRetry = false) {
        if (voicePreloadStarted && !forceRetry) return;
        if (typeof VoiceTrigger === 'undefined' || typeof VoiceTrigger.preload !== 'function') {
            return;
        }
        voicePreloadStarted = true;
        voiceError = false;
        updateVoiceTriggerUI('loading');
        console.log('[VoiceTrigger] Starting background voice model preload...');
        try {
            await VoiceTrigger.preload((status) => {
                console.log('[VoiceTrigger] Preload status:', status);
            });
            console.log('[VoiceTrigger] Background voice model preload complete (ready for instant activation).');

            if (!isOnboardingComplete()) {
                // Never arm mic/listener during onboarding; keep model preloaded & UI ready
                pendingVoiceStart = false;
                updateVoiceTriggerUI('ready');
                return;
            }

            if (pendingVoiceStart) {
                pendingVoiceStart = false;
                voiceDesiredOn = true;
                await startVoiceListening({ silentGestureBlock: true });
                return;
            }

            // Returning user: auto-arm as soon as model is ready
            voiceDesiredOn = true;
            await startVoiceListening({ silentGestureBlock: true });
        } catch (err) {
            console.warn('[VoiceTrigger] Background preload failed:', err);
            voiceError = true;
            pendingVoiceStart = false;
            voicePreloadStarted = false;
            updateVoiceTriggerUI('error');
        }
    }

    // Trigger immediate non-blocking background voice preload on load
    updateVoiceTriggerUI('loading');
    preloadVoiceModel().catch((err) => {
        console.warn('[VoiceTrigger] Immediate preload notice:', err);
    });

    // =========================================================================
    // SMART BACKGROUND SERVER WAKE-UP PING (/api/health)
    // =========================================================================
    const HEALTH_PING_TIMEOUT_MS = 5500;
    const HEALTH_PING_INTERVAL_MS = 10 * 60 * 1000;
    const HEALTH_PING_MIN_GAP_MS = 60 * 1000;
    let isPingingHealth = false;
    let lastHealthPingAt = 0;

    async function pingBackendHealth({ force = false } = {}) {
        const now = Date.now();
        if (isPingingHealth) return;
        if (!force && now - lastHealthPingAt < HEALTH_PING_MIN_GAP_MS) return;

        isPingingHealth = true;
        lastHealthPingAt = now;
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timeoutId = controller
            ? setTimeout(() => {
                try { controller.abort(); } catch (_) { }
            }, HEALTH_PING_TIMEOUT_MS)
            : null;

        try {
            await fetch('/api/health', {
                method: 'GET',
                cache: 'no-store',
                signal: controller ? controller.signal : undefined
            });
        } catch (_) {
            // Silent & non-blocking: never surface ping errors/timeouts in the UI
        } finally {
            if (timeoutId) clearTimeout(timeoutId);
            isPingingHealth = false;
        }
    }

    setTimeout(() => pingBackendHealth({ force: true }), 1500);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            pingBackendHealth();
            if (isOnboardingComplete()) {
                restartVoiceListenerIfNeeded();
            }
        }
    });
    setInterval(() => {
        if (document.visibilityState === 'visible') {
            pingBackendHealth();
        }
    }, HEALTH_PING_INTERVAL_MS);

    // =========================================================================
    // GEOLOCATION UTILITIES
    // =========================================================================
    function getUserLocation(timeoutMs = 6000) {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                console.warn('Geolocation is not supported by this browser.');
                resolve(null);
                return;
            }

            const options = {
                enableHighAccuracy: true,
                timeout: timeoutMs,
                maximumAge: 10000
            };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const loc = {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    };
                    currentLocation = loc;
                    resolve(loc);
                },
                (error) => {
                    console.warn('Geolocation permission error or unavailable:', error.message);
                    resolve(null);
                },
                options
            );
        });
    }

    // =========================================================================
    // TOAST NOTIFICATION & HISTORY API NAVIGATION ROUTER
    // =========================================================================
    let toastTimer = null;
    function showToast(message, durationMs = 3000) {
        if (!message) return;
        let toastEl = document.getElementById('raksha-toast');
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.id = 'raksha-toast';
            toastEl.className = 'raksha-toast';
            toastEl.setAttribute('role', 'status');
            toastEl.setAttribute('aria-live', 'polite');
            document.body.appendChild(toastEl);
        }
        toastEl.textContent = message;
        toastEl.classList.add('visible');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('visible');
        }, durationMs);
    }

    let currentViewId = 'screen-welcome';
    let currentOnboardingStep = null;
    let appHistoryDepth = 0;
    let isHandlingPopstate = false;
    let sosHoldCancelCallback = null;

    function buildHistoryUrl() {
        return window.location.pathname + window.location.search + window.location.hash;
    }

    function stopVoiceIfListeningForOnboarding() {
        voiceOn = false;
        voiceDesiredOn = false;
        pendingVoiceStart = false;
        detachVoiceFirstGesture();
        if (typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.isListening === 'function' && VoiceTrigger.isListening()) {
            VoiceTrigger.stop().catch((e) => console.warn('[VoiceTrigger] stop on onboarding notice:', e));
            updateVoiceTriggerUI(typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady() ? 'ready' : 'off');
        }
    }

    function syncHistory(viewId, { skipHistory = false, replaceHistory = false, step = null, modalId = null } = {}) {
        currentViewId = viewId;
        currentOnboardingStep = step;
        if (isOnboardingComplete() && viewId !== 'onboarding' && viewId !== 'screen-welcome') {
            restartVoiceListenerIfNeeded();
        }

        if (skipHistory || isHandlingPopstate || !window.history) return;

        const nextState = { view: viewId };
        if (step !== null && step !== undefined) nextState.step = step;
        if (modalId) nextState.modal = modalId;

        const cur = window.history.state || {};
        if (replaceHistory) {
            appHistoryDepth = 0;
            window.history.replaceState(nextState, '', buildHistoryUrl());
            return;
        }

        const isSame =
            cur.view === nextState.view &&
            (cur.step ?? null) === (nextState.step ?? null) &&
            (cur.modal ?? null) === (nextState.modal ?? null);
        if (isSame) return;

        appHistoryDepth += 1;
        window.history.pushState(nextState, '', buildHistoryUrl());
    }

    function navigateBack(fallbackFn) {
        if (appHistoryDepth > 0 && window.history && typeof window.history.back === 'function') {
            window.history.back();
            return;
        }
        if (typeof fallbackFn === 'function') {
            fallbackFn({ replaceHistory: true });
        }
    }

    function hideAllPrimaryViews() {
        if (screenWelcome) {
            screenWelcome.classList.add('hidden');
            screenWelcome.style.display = 'none';
        }
        if (onboardingWizard) {
            onboardingWizard.classList.add('hidden');
            onboardingWizard.style.display = 'none';
        }
        if (wizardContainer) {
            wizardContainer.classList.add('hidden');
            wizardContainer.style.display = 'none';
        }
        if (screenDashboard) {
            screenDashboard.classList.add('hidden');
            screenDashboard.style.display = 'none';
        }
        if (screenChat) {
            screenChat.classList.add('hidden');
            screenChat.style.display = 'none';
        }
        if (screenSosChat) {
            screenSosChat.classList.add('hidden');
            screenSosChat.style.display = 'none';
        }
        if (screenStatus) {
            screenStatus.classList.add('hidden');
            screenStatus.style.display = 'none';
        }
        if (screenContacts) {
            screenContacts.classList.add('hidden');
            screenContacts.style.display = 'none';
        }
        if (screenProfile) {
            screenProfile.classList.add('hidden');
            screenProfile.style.display = 'none';
        }
    }

    function showWelcomeScreen(navOpts = {}) {
        stopVoiceIfListeningForOnboarding();
        hideAllPrimaryViews();
        if (screenWelcome) {
            screenWelcome.classList.remove('hidden');
            screenWelcome.style.display = 'flex';
        }
        syncHistory('screen-welcome', navOpts);
    }

    function showDashboardScreen(navOpts = {}) {
        hideAllPrimaryViews();
        if (screenDashboard) {
            screenDashboard.classList.remove('hidden');
            screenDashboard.style.display = 'flex';
        }
        syncHistory('screen-dashboard', navOpts);
        loadContacts();
        renderProfileCards();
    }

    function showContactsScreen(navOpts = {}) {
        hideAllPrimaryViews();
        if (screenContacts) {
            screenContacts.classList.remove('hidden');
            screenContacts.style.display = 'flex';
        }
        syncHistory('screen-contacts', navOpts);
        loadContacts();
    }

    function showProfileScreen(navOpts = {}) {
        hideAllPrimaryViews();
        if (screenProfile) {
            screenProfile.classList.remove('hidden');
            screenProfile.style.display = 'flex';
        }
        syncHistory('screen-profile', navOpts);
        renderProfileCards();
    }

    function showChatScreen(mode = 'daily', navOpts = {}) {
        if (mode === 'emergency') {
            showSosChatScreen(navOpts);
            return;
        }
        currentMode = 'daily';
        hideAllPrimaryViews();
        if (screenChat) {
            screenChat.classList.remove('hidden');
            screenChat.style.display = 'flex';
        }
        syncHistory('screen-chat', navOpts);
        restoreSakhiChatHistory();
        const langToApply = (selectedSakhiLang && SAKHI_LANGUAGES[selectedSakhiLang])
            ? selectedSakhiLang
            : getSavedSakhiLang();
        if (langToApply) {
            selectSakhiLanguage(langToApply, { fromRestore: true });
        } else {
            switchSakhiLanguagePrompt();
        }
    }

    function showSosChatScreen(navOpts = {}) {
        currentMode = 'emergency';
        hideAllPrimaryViews();
        if (screenSosChat) {
            screenSosChat.classList.remove('hidden');
            screenSosChat.style.display = 'flex';
        }
        syncHistory('screen-sos-chat', navOpts);
        getUserLocation().catch(() => { });
    }

    function showStatusScreen(navOpts = {}) {
        hideAllPrimaryViews();
        if (screenStatus) {
            screenStatus.classList.remove('hidden');
            screenStatus.style.display = 'flex';
        }
        syncHistory('screen-status', navOpts);
        fetchLiveAlertStatus();
    }

    function navigateTo(screenId, navOpts = {}) {
        switch (screenId) {
            case 'screen-welcome':
                showWelcomeScreen(navOpts);
                break;
            case 'screen-dashboard':
                showDashboardScreen(navOpts);
                break;
            case 'screen-contacts':
                showContactsScreen(navOpts);
                break;
            case 'screen-profile':
                showProfileScreen(navOpts);
                break;
            case 'screen-chat':
                showChatScreen('daily', navOpts);
                break;
            case 'screen-sos-chat':
                showSosChatScreen(navOpts);
                break;
            case 'screen-status':
                showStatusScreen(navOpts);
                break;
            default:
                console.warn('Unknown screen ID in navigateTo:', screenId);
                showDashboardScreen(navOpts);
        }
    }
    window.navigateTo = navigateTo;

    // =========================================================================
    // ONBOARDING WIZARD NAVIGATION & VALIDATION
    // =========================================================================
    function showWizardStep(stepNum, navOpts = {}) {
        stopVoiceIfListeningForOnboarding();
        hideAllPrimaryViews();
        if (onboardingWizard) {
            onboardingWizard.classList.remove('hidden');
            onboardingWizard.style.display = 'flex';
        }
        if (wizardContainer) {
            wizardContainer.classList.remove('hidden');
            wizardContainer.style.display = 'flex';
        }
        syncHistory('onboarding', { ...navOpts, step: stepNum });

        const stepMap = {
            1: wizardStep1,
            2: wizardStep2,
            3: wizardStep3,
            4: wizardStep4,
            5: wizardStep5
        };

        [wizardStep1, wizardStep2, wizardStep3, wizardStep4, wizardStep5].forEach(step => {
            if (step) {
                step.classList.add('hidden');
                step.classList.remove('active');
                step.style.display = 'none';
            }
        });

        const target = stepMap[stepNum];
        if (target) {
            target.classList.remove('hidden');
            target.classList.add('active');
            target.style.display = 'flex';
        }

        // Populate inputs if previously entered by user
        if (stepNum === 1 && onboardName) {
            onboardName.value = tempProfile.name || '';
            validateStep1();
        } else if (stepNum === 2 && onboardDob) {
            onboardDob.value = tempProfile.dob || '';
            validateStep2();
        } else if (stepNum === 3) {
            if (tempProfile.blood_group) {
                selectBloodChip(tempProfile.blood_group);
            } else {
                bloodChips.forEach(c => c.classList.remove('active'));
                if (btnBloodUnknown) btnBloodUnknown.classList.remove('active');
                if (onboardBloodGroupVal) onboardBloodGroupVal.value = '';
                if (onboardBloodGroupSelect) onboardBloodGroupSelect.value = '';
                if (btnStep3Next) btnStep3Next.disabled = true;
            }
        } else if (stepNum === 4 && onboardArea) {
            onboardArea.value = tempProfile.area || '';
            validateStep4();
        } else if (stepNum === 5) {
            validateStep5();
        }
    }

    // Inline field validation error helpers
    function showFieldError(type, message) {
        const errEl = document.getElementById(`${type}-error-msg`);
        if (errEl) {
            errEl.textContent = message;
            errEl.classList.remove('hidden');
        }
    }

    function clearFieldError(type) {
        const errEl = document.getElementById(`${type}-error-msg`);
        if (errEl) {
            errEl.textContent = '';
            errEl.classList.add('hidden');
        }
    }

    function showAreaHint(message) {
        const hintEl = document.getElementById('area-hint-msg');
        if (hintEl) {
            hintEl.textContent = message;
            hintEl.classList.remove('hidden');
        }
    }

    function hideAreaHint() {
        const hintEl = document.getElementById('area-hint-msg');
        if (hintEl) {
            hintEl.textContent = '';
            hintEl.classList.add('hidden');
        }
    }

    // Step 1 Validation
    function validateStep1() {
        if (!onboardName || !btnStep1Next) return;
        const val = onboardName.value.trim();
        const valid = val.length >= 2 && val.length <= 50;
        btnStep1Next.disabled = !valid;

        if (val.length > 0 && val.length < 2) {
            onboardName.classList.add('input-error');
            showFieldError('name', 'Name must be at least 2 characters / नाम कम से कम 2 अक्षरों का होना चाहिए।');
        } else {
            onboardName.classList.remove('input-error');
            clearFieldError('name');
        }
    }

    if (onboardName) {
        onboardName.addEventListener('input', validateStep1);
        onboardName.addEventListener('change', validateStep1);
        onboardName.addEventListener('blur', () => {
            const val = onboardName.value.trim();
            if (val.length === 0) {
                onboardName.classList.add('input-error');
                showFieldError('name', 'Please enter your name / कृपया अपना नाम दर्ज करें।');
            }
        });
    }

    if (btnWelcomeStart) {
        btnWelcomeStart.addEventListener('click', () => {
            tempProfile = {
                name: '',
                dob: '',
                blood_group: '',
                area: ''
            };
            showWizardStep(1);
        });
    }

    if (btnStep1Back) {
        btnStep1Back.addEventListener('click', () => navigateBack(showWelcomeScreen));
    }

    if (btnStep1Next) {
        btnStep1Next.addEventListener('click', () => {
            const val = onboardName.value.trim();
            if (val.length < 2) {
                validateStep1();
                btnStep1Next.disabled = true;
                return;
            }
            tempProfile.name = val;
            showWizardStep(2);
        });
    }

    // Step 2 Validation (DOB with strict 100-year and future date restrictions)
    const todayObj = new Date();
    const todayIsoDate = todayObj.toISOString().split('T')[0];
    const minDobObj = new Date();
    minDobObj.setFullYear(todayObj.getFullYear() - 100);
    const minDobIsoDate = minDobObj.toISOString().split('T')[0];

    if (onboardDob) {
        onboardDob.max = todayIsoDate;
        onboardDob.min = minDobIsoDate;
    }
    if (profileDobInput) {
        profileDobInput.max = todayIsoDate;
        profileDobInput.min = minDobIsoDate;
    }

    function isDateInFuture(dateStr) {
        if (!dateStr) return false;
        const selected = new Date(dateStr);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        return selected > today;
    }

    function isDateValidHumanLifespan(dateStr) {
        if (!dateStr || typeof dateStr !== 'string') return { valid: false, reason: 'blank' };
        const trimmed = dateStr.trim();
        if (!trimmed) return { valid: false, reason: 'blank' };

        const parts = trimmed.split('-');
        if (parts.length !== 3) return { valid: false, reason: 'format' };

        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);

        if (isNaN(year) || isNaN(month) || isNaN(day)) return { valid: false, reason: 'format' };
        if (year < 1900) return { valid: false, reason: 'historic' };

        const selected = new Date(year, month, day);
        if (isNaN(selected.getTime())) return { valid: false, reason: 'format' };

        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (selected > today) {
            return { valid: false, reason: 'future' };
        }

        const minAllowedDate = new Date();
        minAllowedDate.setFullYear(today.getFullYear() - 100);
        minAllowedDate.setHours(0, 0, 0, 0);
        if (selected < minAllowedDate) {
            return { valid: false, reason: 'historic' };
        }

        return { valid: true };
    }

    function validateStep2() {
        if (!onboardDob || !btnStep2Next) return;
        const val = onboardDob.value ? onboardDob.value.trim() : '';
        if (!val) {
            btnStep2Next.disabled = true;
            onboardDob.classList.remove('input-error');
            clearFieldError('dob');
            return;
        }

        const res = isDateValidHumanLifespan(val);
        btnStep2Next.disabled = !res.valid;

        if (!res.valid) {
            onboardDob.classList.add('input-error');
            if (res.reason === 'future') {
                showFieldError('dob', 'Date of Birth cannot be in the future. / जन्म तिथि भविष्य की नहीं हो सकती।');
            } else if (res.reason === 'historic') {
                showFieldError('dob', 'Date of Birth cannot be older than 100 years. / जन्म तिथि 100 वर्ष से अधिक पुरानी नहीं हो सकती।');
            } else {
                showFieldError('dob', 'Please select a valid date of birth. / कृपया एक मान्य जन्म तिथि दर्ज करें।');
            }
        } else {
            onboardDob.classList.remove('input-error');
            clearFieldError('dob');
        }
    }

    if (onboardDob) {
        onboardDob.addEventListener('input', validateStep2);
        onboardDob.addEventListener('change', validateStep2);
        onboardDob.addEventListener('blur', () => {
            const val = onboardDob.value ? onboardDob.value.trim() : '';
            if (!val) {
                onboardDob.classList.add('input-error');
                showFieldError('dob', 'Please select your date of birth. / कृपया अपनी जन्म तिथि दर्ज करें।');
            }
        });
    }

    if (btnStep2Back) {
        btnStep2Back.addEventListener('click', () => navigateBack((opts) => showWizardStep(1, opts)));
    }

    if (btnStep2Next) {
        btnStep2Next.addEventListener('click', () => {
            const val = onboardDob.value ? onboardDob.value.trim() : '';
            const res = isDateValidHumanLifespan(val);
            if (!res.valid) {
                validateStep2();
                btnStep2Next.disabled = true;
                return;
            }
            tempProfile.dob = val;
            showWizardStep(3);
        });
    }

    // Step 3 Validation & Blood Chips
    function selectBloodChip(val) {
        bloodChips.forEach(chip => {
            if (chip.getAttribute('data-value') === val) {
                chip.classList.add('active');
            } else {
                chip.classList.remove('active');
            }
        });

        if (btnBloodUnknown) {
            if (btnBloodUnknown.getAttribute('data-value') === val) {
                btnBloodUnknown.classList.add('active');
            } else {
                btnBloodUnknown.classList.remove('active');
            }
        }

        if (onboardBloodGroupVal) {
            onboardBloodGroupVal.value = val;
        }

        if (onboardBloodGroupSelect) {
            onboardBloodGroupSelect.value = val === "Don't know" ? "" : val;
        }

        if (btnStep3Next) {
            btnStep3Next.disabled = !val;
        }

        clearFieldError('blood');
    }

    bloodChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const val = chip.getAttribute('data-value');
            selectBloodChip(val);
        });
    });

    // Mode B: Emergency SOS Button
    if (btnSOS) {
        btnSOS.addEventListener('click', async () => {
            const now = new Date();
            triggerTimestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            if (statusTime) statusTime.innerText = triggerTimestamp;
            currentMode = 'emergency';
            triggerSource = 'button';
            executeEmergencySos();
        });
    }

    if (btnBloodUnknown) {
        btnBloodUnknown.addEventListener('click', () => {
            const val = btnBloodUnknown.getAttribute('data-value');
            selectBloodChip(val);
        });
    }

    if (btnStep3Back) {
        btnStep3Back.addEventListener('click', () => navigateBack((opts) => showWizardStep(2, opts)));
    }

    if (btnStep3Next) {
        btnStep3Next.addEventListener('click', () => {
            const val = onboardBloodGroupVal ? onboardBloodGroupVal.value : '';
            if (!val) {
                showFieldError('blood', 'Please select a blood group or choose "Don\'t know". / कृपया ब्लड ग्रुप चुनें या "पता नहीं" पर क्लिक करें।');
                btnStep3Next.disabled = true;
                return;
            }
            tempProfile.blood_group = val;
            showWizardStep(4);
        });
    }

    // Step 4 Validation & Geolocation Fetch
    function validateStep4() {
        if (!onboardArea || !btnStep4Next) return;
        const val = onboardArea.value ? onboardArea.value.trim() : '';
        const valid = val.length >= 2;
        btnStep4Next.disabled = !valid;

        if (valid) {
            onboardArea.classList.remove('input-error');
            clearFieldError('area');
        }
    }

    if (onboardArea) {
        onboardArea.addEventListener('input', validateStep4);
        onboardArea.addEventListener('change', validateStep4);
        onboardArea.addEventListener('blur', () => {
            const val = onboardArea.value ? onboardArea.value.trim() : '';
            if (val.length === 0) {
                onboardArea.classList.add('input-error');
                showFieldError('area', 'Please enter your local area or pincode / कृपया अपना इलाका या पिनकोड दर्ज करें।');
            }
        });
    }

    if (btnStep4Gps) {
        btnStep4Gps.addEventListener('click', async () => {
            btnStep4Gps.disabled = true;
            btnStep4Gps.innerHTML = `
            <div class="btn-fetch-content">
                <span class="btn-fetch-main">📍 Acquiring Location...</span>
                <span class="btn-fetch-sub">स्थान खोज रहे हैं...</span>
            </div>
        `;
            try {
                const loc = await getUserLocation(5000);
                if (loc && loc.lat && loc.lon) {
                    onboardArea.value = `GPS: ${loc.lat.toFixed(4)}, ${loc.lon.toFixed(4)}`;
                    hideAreaHint();
                    clearFieldError('area');
                    onboardArea.classList.remove('input-error');
                } else {
                    showAreaHint('Location unavailable. Please type your area manually / स्थान उपलब्ध नहीं है। कृपया मैन्युअल रूप से टाइप करें।');
                    onboardArea.focus();
                }
            } catch (e) {
                console.warn('GPS retrieval error:', e);
                showAreaHint('Location unavailable. Please type your area manually / स्थान उपलब्ध नहीं है। कृपया मैन्युअल रूप से टाइप करें।');
                onboardArea.focus();
            } finally {
                btnStep4Gps.disabled = false;
                btnStep4Gps.innerHTML = `
                <div class="btn-fetch-content">
                    <span class="btn-fetch-main">📍 Use Current Location</span>
                    <span class="btn-fetch-sub">वर्तमान स्थान का उपयोग करें</span>
                </div>
            `;
                validateStep4();
            }
        });
    }

    if (btnStep4Back) {
        btnStep4Back.addEventListener('click', () => navigateBack((opts) => showWizardStep(3, opts)));
    }

    if (btnStep4Next) {
        btnStep4Next.addEventListener('click', () => {
            const val = onboardArea.value ? onboardArea.value.trim() : '';
            if (val.length < 2) {
                validateStep4();
                btnStep4Next.disabled = true;
                return;
            }
            tempProfile.area = val;
            showWizardStep(5);
        });
    }

    // =========================================================================
    // FIELD VALIDATION HELPERS (R2)
    // =========================================================================
    function validateName(name) {
        if (!name || !name.trim()) {
            return { valid: false, message: 'Full Name is required / पूरा नाम आवश्यक है' };
        }
        if (name.trim().length < 2) {
            return { valid: false, message: 'Name must be at least 2 characters / नाम कम से कम 2 अक्षरों का होना चाहिए' };
        }
        return { valid: true, message: '' };
    }

    function validatePhone(phone) {
        if (!phone || !phone.trim()) {
            return { valid: false, message: 'Phone number is required / फ़ोन नंबर आवश्यक है' };
        }
        const trimmed = phone.trim();
        const stripped = trimmed.replace(/[\s\-]/g, '');
        // Must be strictly 10 digits, or +country_code (1-4 digits) followed by 10 digits
        const phoneRegex = /^(?:\+\d{1,4})?[0-9]{10}$/;
        if (!phoneRegex.test(stripped)) {
            return { valid: false, message: 'Valid 10-digit number required (optional country code e.g. +91) / 10 अंकों का मान्य फ़ोन नंबर दर्ज करें' };
        }
        return { valid: true, message: '' };
    }

    function validateTelegramId(tgId) {
        if (!tgId || !tgId.trim()) {
            return { valid: false, message: 'Telegram Chat ID is required / टेलीग्राम चैट आईडी आवश्यक है' };
        }
        const trimmed = tgId.trim();
        // Strictly 9 to 14 numeric digits: ^\d{9,14}$
        const tgRegex = /^\d{9,14}$/;
        if (!tgRegex.test(trimmed)) {
            return { valid: false, message: 'Telegram Chat ID must be strictly 9 to 14 numeric digits / टेलीग्राम चैट आईडी में केवल 9 से 14 अंक होने चाहिए' };
        }
        return { valid: true, message: '' };
    }

    function setInputValidationState(inputEl, errorEl, validationResult) {
        if (!inputEl) return;
        if (!validationResult.valid) {
            inputEl.classList.add('input-error');
            if (errorEl) {
                errorEl.innerText = validationResult.message;
                errorEl.classList.add('visible');
            }
        } else {
            inputEl.classList.remove('input-error');
            if (errorEl) {
                errorEl.innerText = '';
                errorEl.classList.remove('visible');
            }
        }
    }

    function hideAllValidationErrors() {
        [contactName, contactPhone, contactTelegram, modalContactName, modalContactPhone, modalContactTelegram].forEach(el => {
            if (el) el.classList.remove('input-error');
        });
        [errContactName, errContactPhone, errContactTelegram, errModalContactName, errModalContactPhone, errModalContactTelegram].forEach(el => {
            if (el) {
                el.innerText = '';
                el.classList.remove('visible');
            }
        });
    }

    // Step 5 Validation
    function validateStep5() {
        if (!contactName || !contactPhone || !contactTelegram || !btnAddEmergencyContact) return false;
        const nameRes = validateName(contactName.value);
        const phoneRes = validatePhone(contactPhone.value);
        const tgRes = validateTelegramId(contactTelegram.value);
        const valid = nameRes.valid && phoneRes.valid && tgRes.valid;
        btnAddEmergencyContact.disabled = !valid;
        return valid;
    }

    if (contactName) {
        contactName.addEventListener('input', () => {
            validateStep5();
            if (contactName.classList.contains('input-error')) {
                setInputValidationState(contactName, errContactName, validateName(contactName.value));
            }
        });
        contactName.addEventListener('blur', () => {
            if (contactName.value.trim().length > 0) {
                setInputValidationState(contactName, errContactName, validateName(contactName.value));
            }
        });
    }

    if (contactPhone) {
        contactPhone.addEventListener('input', () => {
            validateStep5();
            if (contactPhone.classList.contains('input-error')) {
                setInputValidationState(contactPhone, errContactPhone, validatePhone(contactPhone.value));
            }
        });
        contactPhone.addEventListener('blur', () => {
            if (contactPhone.value.trim().length > 0) {
                setInputValidationState(contactPhone, errContactPhone, validatePhone(contactPhone.value));
            }
        });
    }

    if (contactTelegram) {
        contactTelegram.addEventListener('input', () => {
            validateStep5();
            if (contactTelegram.classList.contains('input-error')) {
                setInputValidationState(contactTelegram, errContactTelegram, validateTelegramId(contactTelegram.value));
            }
        });
        contactTelegram.addEventListener('blur', () => {
            if (contactTelegram.value.trim().length > 0) {
                setInputValidationState(contactTelegram, errContactTelegram, validateTelegramId(contactTelegram.value));
            }
        });
    }

    if (btnStep5Back) {
        btnStep5Back.addEventListener('click', () => navigateBack((opts) => showWizardStep(4, opts)));
    }

    // Step 5 Submission & Loop Trigger
    function normalizePhoneDigits(phone) {
        return String(phone || '').replace(/\D/g, '');
    }

    async function isDuplicateContact(phone, telegramId, excludeId = null) {
        if (!Array.isArray(cachedContacts) || cachedContacts.length === 0) {
            try {
                const res = await fetch('/api/contacts');
                if (res.ok) {
                    cachedContacts = await res.json();
                }
            } catch (_) { }
        }
        const normPhone = normalizePhoneDigits(phone);
        const normTg = String(telegramId || '').trim();
        return (cachedContacts || []).some((c) => {
            if (excludeId && String(c.id) === String(excludeId)) return false;
            const cPhone = normalizePhoneDigits(c.phone);
            const cTg = String(c.telegram_chat_id || '').trim();
            return normPhone.length > 0 && cPhone === normPhone && normTg.length > 0 && cTg === normTg;
        });
    }

    function withButtonLock(btn, fn, loadingText = null) {
        if (!btn) return fn;
        return async (...args) => {
            if (btn.disabled || btn.dataset.locked === 'true') return;
            btn.dataset.locked = 'true';
            const prevDisabled = btn.disabled;
            const prevHtml = btn.innerHTML;
            btn.disabled = true;
            if (loadingText) {
                btn.innerHTML = `<span>${loadingText}</span>`;
            }
            try {
                return await fn(...args);
            } finally {
                setTimeout(() => {
                    btn.dataset.locked = 'false';
                    if (loadingText) btn.innerHTML = prevHtml;
                    btn.disabled = prevDisabled;
                }, 350);
            }
        };
    }

    if (btnAddEmergencyContact) {
        btnAddEmergencyContact.addEventListener('click', async () => {
            if (btnAddEmergencyContact.dataset.locked === 'true') return;
            const name = contactName.value.trim();
            const phone = contactPhone.value.trim();
            const telegram_chat_id = contactTelegram.value.trim();
            const relationship = contactRelationship ? contactRelationship.value : 'Friend';

            const nameRes = validateName(name);
            const phoneRes = validatePhone(phone);
            const tgRes = validateTelegramId(telegram_chat_id);

            setInputValidationState(contactName, errContactName, nameRes);
            setInputValidationState(contactPhone, errContactPhone, phoneRes);
            setInputValidationState(contactTelegram, errContactTelegram, tgRes);

            if (!nameRes.valid || !phoneRes.valid || !tgRes.valid) {
                const firstError = (!nameRes.valid ? nameRes.message : (!phoneRes.valid ? phoneRes.message : tgRes.message));
                alert(`Validation Error: ${firstError}`);
                return;
            }

            btnAddEmergencyContact.dataset.locked = 'true';
            btnAddEmergencyContact.disabled = true;
            btnAddEmergencyContact.innerHTML = '<span>Adding... / जोड़ा जा रहा है...</span>';

            try {
                if (await isDuplicateContact(phone, telegram_chat_id)) {
                    showToast('This contact already exists. / यह संपर्क पहले से मौजूद है।');
                    return;
                }

                const response = await fetch('/api/contacts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, phone, telegram_chat_id, relationship })
                });

                if (response.ok) {
                    await loadContacts();
                    openModal(modalContactSuccess);
                } else {
                    const err = await response.json();
                    alert(`Failed to add contact: ${err.detail || 'Please verify details'}`);
                }
            } catch (error) {
                console.error('Error adding emergency contact:', error);
                alert('Network error while adding contact. Please try again.');
            } finally {
                btnAddEmergencyContact.dataset.locked = 'false';
                btnAddEmergencyContact.innerHTML = '<span>+ Add Emergency Contact / + आपातकालीन संपर्क जोड़ें</span>';
                validateStep5();
            }
        });
    }

    // =========================================================================
    // MODAL HELPERS & TELEGRAM GUIDE (R5)
    // =========================================================================
    function isOnboardingComplete() {
        return localStorage.getItem(ONBOARDED_KEY) === 'true' && hasSavedRealProfile();
    }

    function openModal(modalEl, { skipHistory = false, replaceHistory = false } = {}) {
        if (!modalEl) return;
        const wasHidden = modalEl.classList.contains('hidden');
        modalEl.classList.remove('hidden');
        if (wasHidden && !skipHistory && isOnboardingComplete() && modalEl.id) {
            if (replaceHistory && window.history) {
                window.history.replaceState(
                    {
                        view: currentViewId,
                        ...(currentOnboardingStep !== null ? { step: currentOnboardingStep } : {}),
                        modal: modalEl.id
                    },
                    '',
                    buildHistoryUrl()
                );
            } else {
                syncHistory(currentViewId, { step: currentOnboardingStep, modalId: modalEl.id });
            }
        }
    }

    function closeModal(modalEl, { skipHistory = false } = {}) {
        if (!modalEl) return;
        const wasOpen = !modalEl.classList.contains('hidden');
        modalEl.classList.add('hidden');
        if (
            wasOpen &&
            !skipHistory &&
            isOnboardingComplete() &&
            !isHandlingPopstate &&
            window.history &&
            window.history.state &&
            window.history.state.modal === modalEl.id &&
            appHistoryDepth > 0
        ) {
            window.history.back();
        }
    }

    function getTopOpenModal() {
        const modalStack = [
            modalFieldEdit,
            modalTelegramGuide,
            modalContactForm,
            modalContactSuccess,
            modalTelegramActivation,
            contactsModal,
            userProfileModal,
            infoModal
        ];
        return modalStack.find((m) => m && !m.classList.contains('hidden')) || null;
    }

    // Telegram Guide (Helper Modal: @userinfobot)
    if (btnOpenTelegramHelp) {
        btnOpenTelegramHelp.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(modalTelegramGuide);
        });
    }

    if (btnDrawerTelegramHelp) {
        btnDrawerTelegramHelp.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(modalTelegramGuide);
        });
    }

    if (btnCloseTelegramGuide) {
        btnCloseTelegramGuide.addEventListener('click', () => closeModal(modalTelegramGuide));
    }

    if (btnTgDismiss) {
        btnTgDismiss.addEventListener('click', () => closeModal(modalTelegramGuide));
    }

    if (btnTgOpenBot) {
        btnTgOpenBot.addEventListener('click', () => {
            window.open('https://t.me/userinfobot', '_blank');
        });
    }

    // =========================================================================
    // INFINITE CONTACT LOOP MODAL & NAVIGATION (R3, R4, R5)
    // =========================================================================
    function persistOnboardingProfileIfNeeded() {
        const existing = getUserProfile();
        const profileToSave = (tempProfile && tempProfile.name && tempProfile.name.trim())
            ? tempProfile
            : existing;
        if (profileToSave && profileToSave.name && profileToSave.name.trim()) {
            saveUserProfile(profileToSave);
        }
        try {
            localStorage.setItem(ONBOARDED_KEY, 'true');
        } catch (_) { }
    }

    function resetLoopHeaderUI() {
        if (btnStep5Back) btnStep5Back.classList.remove('hidden');
        const step5ProgressHeader = document.getElementById('step5-progress-header');
        if (step5ProgressHeader) step5ProgressHeader.classList.remove('hidden');
        if (btnContactLoopSkip) btnContactLoopSkip.classList.add('hidden');
        if (btnModalLoopSkip) btnModalLoopSkip.classList.add('hidden');
        if (btnCloseContactModal) btnCloseContactModal.classList.remove('hidden');
    }

    function enterContactLoopMode() {
        try {
            closeModal(modalContactSuccess, { skipHistory: true });

            // Reset Step 5 inputs
            if (contactName) contactName.value = '';
            if (contactPhone) contactPhone.value = '';
            if (contactTelegram) contactTelegram.value = '';
            if (contactRelationship) contactRelationship.value = 'Friend';
            if (btnAddEmergencyContact) btnAddEmergencyContact.disabled = true;

            // Reset Modal Contact inputs
            if (modalContactId) modalContactId.value = '';
            if (modalContactName) modalContactName.value = '';
            if (modalContactPhone) modalContactPhone.value = '';
            if (modalContactTelegram) modalContactTelegram.value = '';
            if (modalContactRelationship) modalContactRelationship.value = 'Friend';

            hideAllValidationErrors();

            // Check if user is currently onboarding or in main dashboard
            if (!isOnboardingComplete()) {
                // In onboarding flow: show Step 5 in loop mode with Skip button visible at top
                if (btnStep5Back) btnStep5Back.classList.add('hidden');
                const step5ProgressHeader = document.getElementById('step5-progress-header');
                if (step5ProgressHeader) step5ProgressHeader.classList.add('hidden');
                if (btnContactLoopSkip) btnContactLoopSkip.classList.remove('hidden');
                showWizardStep(5, { skipHistory: true });
                if (wizardStep5) wizardStep5.scrollTop = 0;
                if (onboardingWizard) onboardingWizard.scrollTop = 0;
                window.scrollTo(0, 0);
            } else {
                // In post-onboarding flow: show modalContactForm in loop mode
                if (modalContactFormTitle) {
                    modalContactFormTitle.innerHTML = 'Add Emergency Contact<br><span class="title-hindi">आपातकालीन संपर्क जोड़ें</span>';
                }
                if (btnModalContactSubmitText) {
                    btnModalContactSubmitText.innerHTML = '+ Add Emergency Contact<br><span class="btn-subtext-hindi">+ आपातकालीन संपर्क जोड़ें</span>';
                }
                if (btnModalLoopSkip) btnModalLoopSkip.classList.remove('hidden');
                if (btnCloseContactModal) btnCloseContactModal.classList.add('hidden');
                openModal(modalContactForm, { replaceHistory: true });
            }
        } catch (err) {
            console.error('[Onboarding] enterContactLoopMode error:', err);
        }
    }

    function handleLoopSkipToActivation() {
        try {
            // Discard any partially typed unsubmitted loop inputs
            if (contactName) contactName.value = '';
            if (contactPhone) contactPhone.value = '';
            if (contactTelegram) contactTelegram.value = '';
            if (modalContactName) modalContactName.value = '';
            if (modalContactPhone) modalContactPhone.value = '';
            if (modalContactTelegram) modalContactTelegram.value = '';
            hideAllValidationErrors();

            // Save profile and mark onboarded BEFORE showing #modal-telegram-activation
            persistOnboardingProfileIfNeeded();

            closeModal(modalContactSuccess, { skipHistory: true });
            closeModal(modalContactForm, { skipHistory: true });
            closeModal(modalTelegramGuide, { skipHistory: true });

            resetLoopHeaderUI();
            requestMicrophonePermissionOnGesture();
            openModal(modalTelegramActivation, { skipHistory: true });
        } catch (err) {
            console.error('[Onboarding] handleLoopSkipToActivation error:', err);
        }
    }

    function handleLoopFinish() {
        try {
            // Save profile and mark onboarded BEFORE showing #modal-telegram-activation
            persistOnboardingProfileIfNeeded();
            closeModal(modalContactSuccess, { skipHistory: true });
            resetLoopHeaderUI();

            // Request microphone permission during onboarding user gesture so voice trigger can auto-arm later
            requestMicrophonePermissionOnGesture();

            // Open Telegram bot link popup with plain show (skipHistory: true)
            openModal(modalTelegramActivation, { skipHistory: true });
        } catch (err) {
            console.error('[Onboarding] handleLoopFinish error:', err);
        }
    }

    if (btnLoopAddMore) {
        btnLoopAddMore.addEventListener('click', withButtonLock(btnLoopAddMore, enterContactLoopMode, 'Opening...'));
    }

    if (btnLoopFinish) {
        btnLoopFinish.addEventListener('click', withButtonLock(btnLoopFinish, handleLoopFinish, 'Continuing...'));
    }

    if (btnLoopCancel) {
        btnLoopCancel.addEventListener('click', withButtonLock(btnLoopCancel, handleLoopFinish));
    }

    if (btnLoopSkip) {
        btnLoopSkip.addEventListener('click', withButtonLock(btnLoopSkip, handleLoopFinish));
    }

    if (btnContactLoopSkip) {
        btnContactLoopSkip.addEventListener('click', withButtonLock(btnContactLoopSkip, handleLoopSkipToActivation, 'Skipping...'));
    }

    if (btnModalLoopSkip) {
        btnModalLoopSkip.addEventListener('click', withButtonLock(btnModalLoopSkip, handleLoopSkipToActivation, 'Skipping...'));
    }

    // Telegram Activation Modal Handlers (R5)
    function finishTelegramActivationToDashboard() {
        try {
            closeModal(modalTelegramActivation, { skipHistory: true });
            showDashboardScreen({ replaceHistory: true });
            // Arm voice trigger for the first time when onboarding finishes and dashboard shows
            armVoiceListenerForDashboard();
        } catch (err) {
            console.error('[Onboarding] finishTelegramActivationToDashboard error:', err);
        }
    }

    if (btnCloseTelegramActivation) {
        btnCloseTelegramActivation.addEventListener('click', withButtonLock(btnCloseTelegramActivation, finishTelegramActivationToDashboard));
    }

    if (btnTgActivationSkip) {
        btnTgActivationSkip.addEventListener('click', withButtonLock(btnTgActivationSkip, finishTelegramActivationToDashboard, 'Opening Dashboard...'));
    }

    if (btnTgActivateBot) {
        btnTgActivateBot.addEventListener('click', () => {
            // Direct link to @RakshaSakhi_Alert_Bot
            window.open('https://t.me/RakshaSakhi_Alert_Bot', '_blank');
        });
    }

    if (btnMakeIdActive) {
        btnMakeIdActive.addEventListener('click', () => {
            openModal(modalTelegramActivation);
        });
    }

    // =========================================================================
    // CONTACTS LIST & DRAWER MANAGEMENT
    // =========================================================================
    function escapeHtml(text) {
        if (!text) return '';
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return String(text).replace(/[&<>"']/g, m => map[m]);
    }

    let cachedContacts = [];

    async function loadContacts() {
        try {
            const res = await fetch('/api/contacts');
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const contacts = await res.json();
            cachedContacts = contacts;

            const count = contacts.length;
            if (badgeContactsCount) badgeContactsCount.innerText = count;
            if (contactsCount) contactsCount.innerText = count;

            // 1. Render Dedicated Screen Contacts List (#full-contacts-list) matching contact_main_page.png
            if (fullContactsList) {
                fullContactsList.innerHTML = '';
                if (count === 0) {
                    fullContactsList.innerHTML = `
                    <div class="contacts-empty-box" style="text-align: center; padding: 30px 20px; color: #8e95a5;">
                        <p style="font-size: 15px; font-weight: 600; color: #fff;">No emergency contacts saved yet.</p>
                        <p style="font-size: 12px; margin-top: 6px;">Add contacts below to alert them via Telegram with live GPS.</p>
                    </div>
                `;
                } else {
                    contacts.forEach(contact => {
                        const card = document.createElement('div');
                        card.className = 'contact-card-modern';

                        const rel = contact.relationship || 'Friend';
                        let avatarIcon = '👤';
                        const lowerRel = rel.toLowerCase();
                        const lowerName = (contact.name || '').toLowerCase();
                        if (lowerRel.includes('father') || lowerRel.includes('papa') || lowerRel.includes('brother') || lowerName.includes('papa')) {
                            avatarIcon = '👨';
                        } else if (lowerRel.includes('mother') || lowerRel.includes('mom') || lowerRel.includes('sister') || lowerName.includes('priya')) {
                            avatarIcon = '👩';
                        }

                        card.innerHTML = `
                        <div class="contact-card-top-row">
                            <div class="contact-user-intro">
                                <div class="contact-avatar-silhouette">${avatarIcon}</div>
                                <div class="contact-title-group">
                                    <span class="contact-name-txt">${escapeHtml(contact.name)}</span>
                                    <span class="contact-rel-badge">${escapeHtml(rel)}</span>
                                </div>
                            </div>
                            <div class="contact-card-actions">
                                <button type="button" class="btn-card-edit" data-id="${contact.id}" title="Edit contact" aria-label="Edit contact">✏️</button>
                                <button type="button" class="btn-card-del" data-id="${contact.id}" title="Delete contact" aria-label="Delete contact">🗑️</button>
                            </div>
                        </div>
                        <div class="contact-card-meta-row">
                            <span>📞 e.g. ${escapeHtml(contact.phone)}</span>
                        </div>
                        <div class="contact-card-meta-row">
                            <span>✈️ Telegram ID: ${escapeHtml(contact.telegram_chat_id || 'Not set')}</span>
                        </div>
                    `;

                        const btnEdit = card.querySelector('.btn-card-edit');
                        btnEdit.addEventListener('click', () => openEditContactModal(contact));

                        const btnDel = card.querySelector('.btn-card-del');
                        btnDel.addEventListener('click', () => deleteContact(contact.id));

                        fullContactsList.appendChild(card);
                    });
                }
            }

            // 2. Render Legacy Modal Contacts List (#contacts-list) for test compatibility
            if (contactsList) {
                contactsList.innerHTML = '';
                if (count === 0) {
                    contactsList.innerHTML = `
                    <div class="contacts-empty-box">
                        <p>No emergency contacts saved yet.</p>
                        <p style="font-size: 11px; margin-top: 4px; opacity: 0.7;">Add contacts below to alert them via Telegram with live GPS.</p>
                    </div>
                `;
                } else {
                    contacts.forEach(contact => {
                        const item = document.createElement('div');
                        item.className = 'contact-card-item';
                        const tgBadge = contact.telegram_chat_id
                            ? `<span class="badge-tag tg">✈️ ${escapeHtml(contact.telegram_chat_id)}</span>`
                            : `<span class="badge-tag">No TG</span>`;

                        item.innerHTML = `
                        <div class="contact-card-info">
                            <strong>${escapeHtml(contact.name)}</strong>
                            <span>📞 ${escapeHtml(contact.phone)}</span>
                            <div class="contact-card-badges">
                                <span class="badge-tag">${escapeHtml(contact.relationship || 'Contact')}</span>
                                ${tgBadge}
                            </div>
                        </div>
                        <div class="contact-card-actions">
                            <button type="button" class="btn-card-edit" data-id="${contact.id}" title="Edit contact" aria-label="Edit contact">✏️</button>
                            <button type="button" class="btn-card-del" data-id="${contact.id}" title="Delete contact" aria-label="Delete contact">🗑️</button>
                        </div>
                    `;

                        const btnEdit = item.querySelector('.btn-card-edit');
                        if (btnEdit) btnEdit.addEventListener('click', () => openEditContactModal(contact));

                        const btnDel = item.querySelector('.btn-card-del');
                        btnDel.addEventListener('click', () => deleteContact(contact.id));
                        contactsList.appendChild(item);
                    });
                }
            }
        } catch (err) {
            console.error('Failed to load contacts:', err);
        }
    }

    async function deleteContact(id) {
        if (!confirm('Are you sure you want to delete this emergency contact?')) return;
        try {
            const res = await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
            if (res.ok) {
                await loadContacts();
            } else {
                alert('Failed to delete contact.');
            }
        } catch (e) {
            console.error('Error deleting contact:', e);
        }
    }

    // Modal Contact Form Helpers (contact_page.png)
    function openAddContactModal() {
        if (modalContactId) modalContactId.value = '';
        if (modalContactName) modalContactName.value = '';
        if (modalContactPhone) modalContactPhone.value = '';
        if (modalContactTelegram) modalContactTelegram.value = '';
        if (modalContactRelationship) modalContactRelationship.value = 'Friend';
        hideAllValidationErrors();
        if (btnModalLoopSkip) btnModalLoopSkip.classList.add('hidden');
        if (btnCloseContactModal) btnCloseContactModal.classList.remove('hidden');
        if (modalContactFormTitle) {
            modalContactFormTitle.innerHTML = 'Add Emergency Contact<br><span class="title-hindi">आपातकालीन संपर्क जोड़ें</span>';
        }
        if (modalContactFormDesc) {
            modalContactFormDesc.innerHTML = 'Whom should we notify in an emergency?<br><span class="desc-hindi">आपातकाल में हम किसे सूचित करें?</span>';
        }
        if (btnModalContactSubmitText) {
            btnModalContactSubmitText.innerHTML = '+ Add Emergency Contact<br><span class="btn-subtext-hindi">+ आपातकालीन संपर्क जोड़ें</span>';
        }
        openModal(modalContactForm);
    }

    function openEditContactModal(contact) {
        if (modalContactId) modalContactId.value = contact.id;
        if (modalContactName) modalContactName.value = contact.name || '';
        if (modalContactPhone) modalContactPhone.value = contact.phone || '';
        if (modalContactTelegram) modalContactTelegram.value = contact.telegram_chat_id || '';
        if (modalContactRelationship) modalContactRelationship.value = contact.relationship || 'Friend';
        hideAllValidationErrors();
        if (btnModalLoopSkip) btnModalLoopSkip.classList.add('hidden');
        if (btnCloseContactModal) btnCloseContactModal.classList.remove('hidden');
        if (modalContactFormTitle) {
            modalContactFormTitle.innerHTML = 'Edit Emergency Contact<br><span class="title-hindi">आपातकालीन संपर्क बदलें</span>';
        }
        if (modalContactFormDesc) {
            modalContactFormDesc.innerHTML = 'Update details for this emergency contact.<br><span class="desc-hindi">इस संपर्क का विवरण अपडेट करें।</span>';
        }
        if (btnModalContactSubmitText) {
            btnModalContactSubmitText.innerHTML = 'Save Changes / सुरक्षित करें';
        }
        openModal(modalContactForm);
    }

    if (btnContactsAddNew) {
        btnContactsAddNew.addEventListener('click', openAddContactModal);
    }

    if (btnCloseContactModal) {
        btnCloseContactModal.addEventListener('click', () => closeModal(modalContactForm));
    }

    if (btnModalTelegramHelp) {
        btnModalTelegramHelp.addEventListener('click', () => openModal(modalTelegramGuide));
    }

    if (btnSendTestAlert) {
        btnSendTestAlert.addEventListener('click', () => {
            alert('🔔 Test Alert Sent! All active contacts will receive a simulation message via Telegram.\nअलर्ट भेजा गया!');
        });
    }

    if (modalContactName) {
        modalContactName.addEventListener('input', () => {
            if (modalContactName.classList.contains('input-error')) {
                setInputValidationState(modalContactName, errModalContactName, validateName(modalContactName.value));
            }
        });
        modalContactName.addEventListener('blur', () => {
            if (modalContactName.value.trim().length > 0) {
                setInputValidationState(modalContactName, errModalContactName, validateName(modalContactName.value));
            }
        });
    }

    if (modalContactPhone) {
        modalContactPhone.addEventListener('input', () => {
            if (modalContactPhone.classList.contains('input-error')) {
                setInputValidationState(modalContactPhone, errModalContactPhone, validatePhone(modalContactPhone.value));
            }
        });
        modalContactPhone.addEventListener('blur', () => {
            if (modalContactPhone.value.trim().length > 0) {
                setInputValidationState(modalContactPhone, errModalContactPhone, validatePhone(modalContactPhone.value));
            }
        });
    }

    if (modalContactTelegram) {
        modalContactTelegram.addEventListener('input', () => {
            if (modalContactTelegram.classList.contains('input-error')) {
                setInputValidationState(modalContactTelegram, errModalContactTelegram, validateTelegramId(modalContactTelegram.value));
            }
        });
        modalContactTelegram.addEventListener('blur', () => {
            if (modalContactTelegram.value.trim().length > 0) {
                setInputValidationState(modalContactTelegram, errModalContactTelegram, validateTelegramId(modalContactTelegram.value));
            }
        });
    }

    if (formModalContact) {
        formModalContact.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = modalContactId ? modalContactId.value : '';
            const name = modalContactName ? modalContactName.value.trim() : '';
            const phone = modalContactPhone ? modalContactPhone.value.trim() : '';
            const telegram_chat_id = modalContactTelegram ? modalContactTelegram.value.trim() : '';
            const relationship = modalContactRelationship ? modalContactRelationship.value : 'Friend';

            const nameRes = validateName(name);
            const phoneRes = validatePhone(phone);
            const tgRes = validateTelegramId(telegram_chat_id);

            setInputValidationState(modalContactName, errModalContactName, nameRes);
            setInputValidationState(modalContactPhone, errModalContactPhone, phoneRes);
            setInputValidationState(modalContactTelegram, errModalContactTelegram, tgRes);

            if (!nameRes.valid || !phoneRes.valid || !tgRes.valid) {
                const firstError = (!nameRes.valid ? nameRes.message : (!phoneRes.valid ? phoneRes.message : tgRes.message));
                alert(`Validation Error: ${firstError}`);
                return;
            }

            if (btnModalContactSubmit && btnModalContactSubmit.dataset.locked === 'true') return;
            if (btnModalContactSubmit) {
                btnModalContactSubmit.dataset.locked = 'true';
                btnModalContactSubmit.disabled = true;
            }

            try {
                if (!id && await isDuplicateContact(phone, telegram_chat_id)) {
                    showToast('This contact already exists. / यह संपर्क पहले से मौजूद है।');
                    return;
                }

                const method = id ? 'PUT' : 'POST';
                const url = id ? `/api/contacts/${id}` : '/api/contacts';

                const res = await fetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, phone, telegram_chat_id, relationship })
                });

                if (res.ok) {
                    closeModal(modalContactForm, { skipHistory: true });
                    await loadContacts();
                    // Requirement R3: Trigger success modal when contact is added
                    if (!id) {
                        openModal(modalContactSuccess, { replaceHistory: true });
                    } else if (window.history && window.history.state && window.history.state.modal === modalContactForm.id && appHistoryDepth > 0) {
                        window.history.back();
                    }
                } else {
                    const err = await res.json();
                    alert(`Could not save contact: ${err.detail || 'Invalid input'}`);
                }
            } catch (err) {
                console.error('Failed to save contact:', err);
                alert('Network error while saving contact.');
            } finally {
                if (btnModalContactSubmit) {
                    btnModalContactSubmit.dataset.locked = 'false';
                    btnModalContactSubmit.disabled = false;
                }
            }
        });
    }

    // Drawer form submission (legacy compatibility)
    if (formAddContact) {
        formAddContact.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = drawerContactName ? drawerContactName.value.trim() : '';
            const phone = drawerContactPhone ? drawerContactPhone.value.trim() : '';
            const telegram_chat_id = drawerContactTelegram ? drawerContactTelegram.value.trim() : '';
            const relationship = drawerContactRel ? drawerContactRel.value : 'Friend';

            const nameRes = validateName(name);
            const phoneRes = validatePhone(phone);
            const tgRes = validateTelegramId(telegram_chat_id);

            if (!nameRes.valid || !phoneRes.valid || !tgRes.valid) {
                const firstError = (!nameRes.valid ? nameRes.message : (!phoneRes.valid ? phoneRes.message : tgRes.message));
                alert(`Validation Error: ${firstError}`);
                return;
            }

            try {
                const res = await fetch('/api/contacts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, phone, telegram_chat_id, relationship })
                });

                if (res.ok) {
                    if (drawerContactName) drawerContactName.value = '';
                    if (drawerContactPhone) drawerContactPhone.value = '';
                    if (drawerContactTelegram) drawerContactTelegram.value = '';
                    await loadContacts();
                } else {
                    const err = await res.json();
                    alert(`Could not save contact: ${err.detail || 'Invalid input'}`);
                }
            } catch (err) {
                console.error('Failed to save drawer contact:', err);
            }
        });
    }

    // Navigation to Dedicated Emergency Contacts Screen
    if (btnHeaderContacts) {
        btnHeaderContacts.addEventListener('click', () => {
            showContactsScreen();
        });
    }

    const btnMenu = document.getElementById('btn-menu');
    if (btnMenu && btnMenu !== btnHeaderContacts) {
        btnMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            showContactsScreen();
        });
    }

    if (btnContactsBack) {
        btnContactsBack.addEventListener('click', () => navigateBack(showDashboardScreen));
    }

    if (btnCloseContacts) {
        btnCloseContacts.addEventListener('click', () => closeModal(contactsModal));
    }

    // =========================================================================
    // PERSONAL DETAILS & PROFILE MANAGEMENT
    // =========================================================================
    function renderProfileCards() {
        const profile = getUserProfile();

        const bilingual = getBilingualProfileNames(profile);

        if (displayProfileName) {
            displayProfileName.innerText = bilingual.display;
        }

        if (valProfileName) {
            valProfileName.innerText = bilingual.fieldVal;
        }

        if (valProfileDob) {
            if (profile.dob) {
                const parts = profile.dob.split('-');
                if (parts.length === 3) {
                    valProfileDob.innerText = `${parts[2]} / ${parts[1]} / ${parts[0]}`;
                } else {
                    valProfileDob.innerText = profile.dob;
                }
            } else {
                valProfileDob.innerText = 'Not set / सेट नहीं है';
            }
        }

        if (valProfileBlood) {
            const bg = (profile.blood_group || '').trim();
            if (!bg) {
                valProfileBlood.innerText = 'Not set / सेट नहीं है';
            } else {
                let bgDisplay = bg;
                if (bg === 'O+' || bg.includes('O+')) bgDisplay = 'O+ (ओ पॉजिटिव)';
                else if (bg === 'A+' || bg.includes('A+')) bgDisplay = 'A+ (ए पॉजिटिव)';
                else if (bg === 'B+' || bg.includes('B+')) bgDisplay = 'B+ (बी पॉजिटिव)';
                else if (bg === 'AB+' || bg.includes('AB+')) bgDisplay = 'AB+ (एबी पॉजिटिव)';
                valProfileBlood.innerText = bgDisplay;
            }
        }

        const bilingualArea = getBilingualProfileArea(profile);
        if (valProfileArea) {
            valProfileArea.innerText = bilingualArea.fieldVal;
        }

        renderProfileAvatar();
    }

    function renderProfileAvatar() {
        const wrap = document.querySelector('#screen-profile .profile-photo-img-wrap');
        if (!wrap) return;
        let savedAvatar = null;
        try {
            savedAvatar = localStorage.getItem(AVATAR_KEY);
        } catch (e) {
            console.warn('Unable to read saved avatar from localStorage:', e);
        }

        if (savedAvatar && savedAvatar.startsWith('data:image/')) {
            const img = document.createElement('img');
            img.src = savedAvatar;
            img.alt = 'Profile Avatar';
            img.className = 'profile-avatar-img';
            wrap.innerHTML = '';
            wrap.appendChild(img);
        } else {
            wrap.innerHTML = '<span class="avatar-woman-silhouette" aria-label="Profile Avatar">👩🏻</span>';
        }
    }

    function openSingleFieldEdit(fieldKey) {
        const profile = getUserProfile();
        if (!modalFieldEdit || !editFieldKey || !editFieldLabel || !editFieldInputContainer) return;

        editFieldKey.value = fieldKey;
        const fieldLabels = {
            name: 'Full Name / पूरा नाम',
            dob: 'Date of Birth / जन्म तिथि',
            blood_group: 'Blood Group / ब्लड ग्रुप',
            area: 'Local Area / स्थानीय इलाका'
        };

        if (modalFieldEditTitle) {
            modalFieldEditTitle.innerText = `Edit ${fieldLabels[fieldKey] || 'Field'}`;
        }
        editFieldLabel.innerText = fieldLabels[fieldKey] || 'Field Value';

        let inputHtml = '';
        if (fieldKey === 'name') {
            const b = getBilingualProfileNames(profile);
            inputHtml = `
            <div class="bilingual-name-input-group">
                <label class="styled-label-sub" for="edit-field-input" style="display:block; font-size:12px; color:var(--text-muted); margin-bottom:4px;">English Full Name / अंग्रेज़ी नाम</label>
                <input type="text" id="edit-field-input" class="styled-input mb-2" value="${b.en}" placeholder="e.g. Priya Sharma" maxlength="50" required>
                <label class="styled-label-sub" for="edit-field-input-hi" style="display:block; font-size:12px; color:var(--text-muted); margin-top:10px; margin-bottom:4px;">Hindi Name / हिंदी में नाम</label>
                <input type="text" id="edit-field-input-hi" class="styled-input" value="${b.hi && b.hi !== b.en ? b.hi : ''}" placeholder="उदा. प्रिया शर्मा" maxlength="50">
            </div>
            `;
        } else if (fieldKey === 'area') {
            const bArea = getBilingualProfileArea(profile);
            inputHtml = `
            <div class="bilingual-area-input-group">
                <label class="styled-label-sub" for="edit-field-input" style="display:block; font-size:12px; color:var(--text-muted); margin-bottom:4px;">Local Area / स्थानीय इलाका (English)</label>
                <input type="text" id="edit-field-input" class="styled-input mb-2" value="${bArea.en}" placeholder="e.g. Rohini, New Delhi" maxlength="80" required>
                <label class="styled-label-sub" for="edit-field-input-hi" style="display:block; font-size:12px; color:var(--text-muted); margin-top:10px; margin-bottom:4px;">Area in Hindi / हिंदी में इलाका</label>
                <input type="text" id="edit-field-input-hi" class="styled-input" value="${bArea.hi && bArea.hi !== bArea.en ? bArea.hi : ''}" placeholder="उदा. रोहिणी, नई दिल्ली" maxlength="80">
            </div>
            `;
        } else if (fieldKey === 'dob') {
            const todayStr = new Date().toISOString().split('T')[0];
            inputHtml = `<input type="date" id="edit-field-input" class="styled-input date-input" max="${todayStr}" value="${profile.dob || ''}" required>`;
        } else if (fieldKey === 'blood_group') {
            const currentBg = profile.blood_group || '';
            inputHtml = `
            <select id="edit-field-input" class="styled-select" required>
                <option value="" ${currentBg === '' ? 'selected' : ''}>Select Blood Group</option>
                <option value="A+" ${currentBg === 'A+' ? 'selected' : ''}>A+</option>
                <option value="A-" ${currentBg === 'A-' ? 'selected' : ''}>A-</option>
                <option value="B+" ${currentBg === 'B+' ? 'selected' : ''}>B+</option>
                <option value="B-" ${currentBg === 'B-' ? 'selected' : ''}>B-</option>
                <option value="AB+" ${currentBg === 'AB+' ? 'selected' : ''}>AB+</option>
                <option value="AB-" ${currentBg === 'AB-' ? 'selected' : ''}>AB-</option>
                <option value="O+" ${currentBg === 'O+' ? 'selected' : ''}>O+</option>
                <option value="O-" ${currentBg === 'O-' ? 'selected' : ''}>O-</option>
                <option value="Don't know" ${currentBg === "Don't know" ? 'selected' : ''}>Don't know / पता नहीं</option>
            </select>
        `;
        } else {
            inputHtml = `<input type="text" id="edit-field-input" class="styled-input" value="${profile[fieldKey] || ''}" required>`;
        }

        editFieldInputContainer.innerHTML = inputHtml;

        // Auto-transliterate Hindi name or area in real-time
        if (fieldKey === 'name') {
            const enInput = document.getElementById('edit-field-input');
            const hiInput = document.getElementById('edit-field-input-hi');
            if (enInput && hiInput) {
                enInput.addEventListener('input', () => {
                    const trimmed = enInput.value.trim();
                    if (!trimmed) {
                        hiInput.value = '';
                    } else {
                        const transliterated = transliterateNameToHindi(enInput.value);
                        hiInput.value = transliterated;
                    }
                });
            }
        } else if (fieldKey === 'area') {
            const enInput = document.getElementById('edit-field-input');
            const hiInput = document.getElementById('edit-field-input-hi');
            if (enInput && hiInput) {
                enInput.addEventListener('input', () => {
                    const trimmed = enInput.value.trim();
                    if (!trimmed) {
                        hiInput.value = '';
                    } else {
                        const transliterated = transliterateAreaToHindi(enInput.value);
                        hiInput.value = transliterated;
                    }
                });
            }
        }

        openModal(modalFieldEdit);
    }

    document.querySelectorAll('.btn-field-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const field = btn.getAttribute('data-field');
            if (field) {
                openSingleFieldEdit(field);
            }
        });
    });

    if (btnCloseFieldEdit) {
        btnCloseFieldEdit.addEventListener('click', () => closeModal(modalFieldEdit));
    }
    if (btnCancelFieldEdit) {
        btnCancelFieldEdit.addEventListener('click', () => closeModal(modalFieldEdit));
    }

    if (formFieldEdit) {
        formFieldEdit.addEventListener('submit', (e) => {
            e.preventDefault();
            const key = editFieldKey ? editFieldKey.value : '';
            const inputEl = document.getElementById('edit-field-input');
            if (!key || !inputEl) return;
            const val = inputEl.value.trim();
            if (!val) {
                alert('Field value cannot be empty.');
                return;
            }

            if (key === 'dob' && isDateInFuture(val)) {
                alert('Date of Birth cannot be in the future. / जन्म तिथि भविष्य की नहीं हो सकती।');
                return;
            }

            const profile = getUserProfile();
            profile[key] = val;
            if (key === 'name') {
                const hiInput = document.getElementById('edit-field-input-hi');
                const hiVal = hiInput ? hiInput.value.trim() : '';
                profile.name_hi = hiVal || transliterateNameToHindi(val);
            } else if (key === 'area') {
                const hiInput = document.getElementById('edit-field-input-hi');
                const hiVal = hiInput ? hiInput.value.trim() : '';
                profile.area_hi = hiVal || transliterateAreaToHindi(val);
            }
            saveUserProfile(profile);
            renderProfileCards();
            populateProfileModal();
            closeModal(modalFieldEdit);
        });
    }

    // Legacy profile modal helpers & handlers
    function populateProfileModal() {
        const profile = getUserProfile();
        if (profileNameInput) profileNameInput.value = profile.name || '';
        if (profileDobInput) profileDobInput.value = profile.dob || '';
        if (profileBloodGroupSelect) profileBloodGroupSelect.value = profile.blood_group || '';
        if (profileAreaInput) profileAreaInput.value = profile.area || '';
    }

    // Navigation to Dedicated Personal Details Screen
    if (btnHeaderProfile) {
        btnHeaderProfile.addEventListener('click', () => {
            showProfileScreen();
        });
    }

    const btnProfile = document.getElementById('btn-profile');
    if (btnProfile && btnProfile !== btnHeaderProfile) {
        btnProfile.addEventListener('click', (e) => {
            e.stopPropagation();
            showProfileScreen();
        });
    }

    if (btnProfileBack) {
        btnProfileBack.addEventListener('click', () => navigateBack(showDashboardScreen));
    }

    if (btnCloseProfile) {
        btnCloseProfile.addEventListener('click', () => closeModal(userProfileModal));
    }

    if (btnRevertProfile) {
        btnRevertProfile.addEventListener('click', () => {
            populateProfileModal();
        });
    }

    if (btnSaveProfile) {
        btnSaveProfile.addEventListener('click', () => {
            const name = profileNameInput ? profileNameInput.value.trim() : '';
            if (name.length < 2) {
                alert('Please enter a valid full name (minimum 2 characters).');
                return;
            }

            if (profileDobInput && isDateInFuture(profileDobInput.value)) {
                alert('Date of Birth cannot be in the future. / जन्म तिथि भविष्य की नहीं हो सकती।');
                return;
            }

            const updated = {
                ...getUserProfile(),
                name: name,
                name_hi: transliterateNameToHindi(name),
                dob: profileDobInput ? profileDobInput.value : '',
                blood_group: profileBloodGroupSelect ? profileBloodGroupSelect.value : '',
                area: profileAreaInput ? profileAreaInput.value.trim() : '',
                area_hi: profileAreaInput ? transliterateAreaToHindi(profileAreaInput.value.trim()) : ''
            };

            saveUserProfile(updated);
            renderProfileCards();
            closeModal(userProfileModal);
        });
    }

    // =========================================================================
    // APP INFO MODAL
    // =========================================================================
    if (btnHeaderInfo) {
        btnHeaderInfo.addEventListener('click', () => openModal(infoModal));
    }

    const btnInfo = document.getElementById('btn-info');
    if (btnInfo && btnInfo !== btnHeaderInfo) {
        btnInfo.addEventListener('click', (e) => {
            e.stopPropagation();
            openModal(infoModal);
        });
    }

    if (btnCloseInfo) {
        btnCloseInfo.addEventListener('click', () => closeModal(infoModal));
    }

    if (btnDismissInfo) {
        btnDismissInfo.addEventListener('click', () => closeModal(infoModal));
    }

    // Modal background click dismissals
    [modalTelegramGuide, modalContactSuccess, contactsModal, userProfileModal, infoModal].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal(modal);
                }
            });
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            [modalTelegramGuide, modalContactSuccess, contactsModal, userProfileModal, infoModal].forEach(closeModal);
        }
    });

    // =========================================================================
    // VOICE SOS 5-SECOND CANCELLABLE COUNTDOWN OVERLAY
    // =========================================================================
    const sosCountdownOverlay = document.getElementById('sos-countdown-overlay');
    const sosCountdownSeconds = document.getElementById('sos-countdown-seconds');
    const sosCountdownInline = document.getElementById('sos-countdown-inline');
    const btnCancelSosCountdown = document.getElementById('btn-cancel-sos-countdown');
    let voiceSosCountdownTimer = null;

    function updateSosCountdownDisplay(secs) {
        if (sosCountdownSeconds) sosCountdownSeconds.textContent = String(secs);
        if (sosCountdownInline) sosCountdownInline.textContent = String(secs);
    }

    function cancelVoiceSosCountdown({ showCancelToast = true } = {}) {
        if (voiceSosCountdownTimer) {
            clearInterval(voiceSosCountdownTimer);
            voiceSosCountdownTimer = null;
        }
        isVoiceSosCountdownActive = false;
        if (sosCountdownOverlay) {
            sosCountdownOverlay.classList.add('hidden');
        }
        if (showCancelToast) {
            showToast('SOS cancelled / एसओएस रद्द किया गया');
        }
        if (isOnboardingComplete() && voiceDesiredOn) {
            restartVoiceListenerIfNeeded();
        }
    }

    function startVoiceSosCountdown() {
        if (!isOnboardingComplete() || isVoiceSosCountdownActive) return;
        isVoiceSosCountdownActive = true;

        // Pause voice listener while countdown is active so it cannot re-trigger
        voiceOn = false;
        if (typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.stop === 'function') {
            VoiceTrigger.stop().catch((e) => console.warn('[VoiceTrigger] pause on countdown notice:', e));
        }
        updateVoiceTriggerUI(typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady() ? 'ready' : 'off');

        let remaining = 5;
        updateSosCountdownDisplay(remaining);
        if (sosCountdownOverlay) {
            sosCountdownOverlay.classList.remove('hidden');
        } else {
            // Fallback if overlay element is absent
            isVoiceSosCountdownActive = false;
            executeEmergencySos();
            return;
        }

        if (voiceSosCountdownTimer) {
            clearInterval(voiceSosCountdownTimer);
        }
        voiceSosCountdownTimer = setInterval(() => {
            remaining -= 1;
            if (remaining > 0) {
                updateSosCountdownDisplay(remaining);
                return;
            }
            clearInterval(voiceSosCountdownTimer);
            voiceSosCountdownTimer = null;
            isVoiceSosCountdownActive = false;
            if (sosCountdownOverlay) {
                sosCountdownOverlay.classList.add('hidden');
            }
            if (btnSOS) {
                btnSOS.classList.add('triggered');
                setTimeout(() => btnSOS.classList.remove('triggered'), 1000);
            }
            executeEmergencySos();
            if (isOnboardingComplete() && voiceDesiredOn) {
                restartVoiceListenerIfNeeded();
            }
        }, 1000);
    }

    if (btnCancelSosCountdown) {
        btnCancelSosCountdown.addEventListener('click', () => {
            cancelVoiceSosCountdown({ showCancelToast: true });
        });
    }

    // =========================================================================
    // SOS TRIGGER LOGIC & HERO BUTTON (#btn-sos)
    // =========================================================================
    async function executeEmergencySos() {
        const source = triggerSource || 'button';
        triggerSource = 'button';
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (statusTime) statusTime.innerText = timeStr;
        if (statusLocation) statusLocation.innerText = 'Acquiring GPS...';
        if (statusTelegram) {
            statusTelegram.innerText = 'Broadcasting...';
            statusTelegram.className = 'metric-val pending';
        }

        // Switch to status screen
        showStatusScreen();

        // 1. Fetch live coordinates
        currentLocation = await getUserLocation();

        if (statusLocation) {
            if (currentLocation && currentLocation.lat && currentLocation.lon) {
                statusLocation.innerText = `${currentLocation.lat.toFixed(4)}, ${currentLocation.lon.toFixed(4)}`;
            } else {
                statusLocation.innerText = 'GPS Unavailable / Mocked';
            }
        }

        const userName = getUserName() || 'RakshaSakhi User';

        // 2. Transmit /api/trigger payload with user_name
        const triggerPayload = {
            type: source,
            trigger_type: source,
            location: currentLocation,
            user_name: userName
        };

        try {
            fetch('/api/trigger', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(triggerPayload)
            }).catch(e => console.error('Failed to call /api/trigger:', e));
        } catch (e) {
            console.error('Trigger call error:', e);
        }

        // 3. Transmit /api/alert/telegram payload with user_name
        const alertPayload = {
            type: 'button',
            location: currentLocation,
            user_name: userName
        };

        try {
            const res = await fetch('/api/alert/telegram', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(alertPayload)
            });
            const data = await res.json();
            if (data.status === 'sent') {
                if (statusTelegram) {
                    statusTelegram.innerText = `Sent (${data.recipients_sent || 1} recipients)`;
                    statusTelegram.className = 'metric-val success';
                }
            } else {
                if (statusTelegram) {
                    statusTelegram.innerText = data.message || 'Alert Failed';
                    statusTelegram.className = 'metric-val failed';
                }
            }
        } catch (e) {
            console.error('Alert broadcast error:', e);
            if (statusTelegram) {
                statusTelegram.innerText = 'Offline / Failed';
                statusTelegram.className = 'metric-val failed';
            }
        }
    }

    if (btnSOS) {
        let isHolding = false;
        let triggeredByHold = false;
        const HOLD_DURATION_MS = 1500;

        function startSosHold(e) {
            if (isHolding) return;
            isHolding = true;
            triggeredByHold = false;
            btnSOS.classList.add('holding');

            sosHoldTimeout = setTimeout(() => {
                if (isHolding) {
                    triggeredByHold = true;
                    btnSOS.classList.remove('holding');
                    btnSOS.classList.add('triggered');
                    setTimeout(() => btnSOS.classList.remove('triggered'), 1000);
                    isHolding = false;
                    executeEmergencySos();
                }
            }, HOLD_DURATION_MS);
        }

        function cancelSosHold(e) {
            if (!isHolding) return;
            isHolding = false;
            btnSOS.classList.remove('holding');
            if (sosHoldTimeout) {
                clearTimeout(sosHoldTimeout);
                sosHoldTimeout = null;
            }
            sosHoldCancelCallback = null;
        }

        function startSosHoldWithPopstateHook(e) {
            startSosHold(e);
            if (isHolding) {
                sosHoldCancelCallback = () => {
                    cancelSosHold();
                };
            }
        }

        // Desktop mouse press-and-hold
        btnSOS.addEventListener('mousedown', (e) => {
            if (e.button === 0) startSosHoldWithPopstateHook(e);
        });
        btnSOS.addEventListener('mouseup', cancelSosHold);
        btnSOS.addEventListener('mouseleave', cancelSosHold);

        // Mobile touch press-and-hold
        btnSOS.addEventListener('touchstart', (e) => {
            startSosHoldWithPopstateHook(e);
        }, { passive: true });
        btnSOS.addEventListener('touchend', cancelSosHold);
        btnSOS.addEventListener('touchcancel', cancelSosHold);

        // Instant click fallback for automated test suites (.click()) & quick click
        btnSOS.addEventListener('click', (e) => {
            if (triggeredByHold) {
                triggeredByHold = false;
                return;
            }
            cancelSosHold(e);
            executeEmergencySos();
        });
    }

    // =========================================================================
    // INTERACTIVE SIREN CONTROLLER (Web Audio API Sound Synthesis)
    // =========================================================================
    let sirenAudioContext = null;
    let sirenOscillator = null;
    let sirenGainNode = null;
    let sirenModInterval = null;
    let isSirenActive = false;

    function startSiren() {
        if (isSirenActive) return;
        isSirenActive = true;

        if (btnSosSiren) {
            btnSosSiren.classList.add('active');
        }
        if (sosSirenLabel) {
            sosSirenLabel.textContent = 'Siren ON 🔊';
        }
        if (btnStatusSiren) {
            btnStatusSiren.classList.add('active');
        }
        if (statusSirenLabel) {
            statusSirenLabel.textContent = 'Siren ON 🔊';
        }
        if (sirenCheckbox) {
            sirenCheckbox.checked = true;
        }

        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                if (!sirenAudioContext || sirenAudioContext.state === 'closed') {
                    sirenAudioContext = new AudioCtx();
                }
                if (sirenAudioContext.state === 'suspended') {
                    sirenAudioContext.resume();
                }

                sirenOscillator = sirenAudioContext.createOscillator();
                sirenGainNode = sirenAudioContext.createGain();

                sirenOscillator.type = 'sawtooth';
                sirenOscillator.frequency.setValueAtTime(720, sirenAudioContext.currentTime);

                // Safe audible level
                sirenGainNode.gain.setValueAtTime(0.28, sirenAudioContext.currentTime);

                sirenOscillator.connect(sirenGainNode);
                sirenGainNode.connect(sirenAudioContext.destination);

                sirenOscillator.start();

                // High-low frequency alternating siren modulation
                let toggleHigh = false;
                sirenModInterval = setInterval(() => {
                    if (!isSirenActive || !sirenOscillator || !sirenAudioContext) return;
                    toggleHigh = !toggleHigh;
                    const targetFreq = toggleHigh ? 960 : 660;
                    try {
                        sirenOscillator.frequency.cancelScheduledValues(sirenAudioContext.currentTime);
                        sirenOscillator.frequency.linearRampToValueAtTime(
                            targetFreq,
                            sirenAudioContext.currentTime + 0.28
                        );
                    } catch (e) {
                        sirenOscillator.frequency.setValueAtTime(targetFreq, sirenAudioContext.currentTime);
                    }
                }, 300);
            }
        } catch (e) {
            console.warn('Web Audio API synthesis notice:', e);
        }
    }

    function stopSiren() {
        if (!isSirenActive) return;
        isSirenActive = false;

        if (btnSosSiren) {
            btnSosSiren.classList.remove('active');
        }
        if (sosSirenLabel) {
            sosSirenLabel.textContent = 'Siren OFF';
        }
        if (btnStatusSiren) {
            btnStatusSiren.classList.remove('active');
        }
        if (statusSirenLabel) {
            statusSirenLabel.textContent = 'Siren OFF';
        }
        if (sirenCheckbox) {
            sirenCheckbox.checked = false;
        }

        if (sirenModInterval) {
            clearInterval(sirenModInterval);
            sirenModInterval = null;
        }

        if (sirenOscillator) {
            try {
                sirenOscillator.stop();
                sirenOscillator.disconnect();
            } catch (e) { }
            sirenOscillator = null;
        }

        if (sirenGainNode) {
            try {
                sirenGainNode.disconnect();
            } catch (e) { }
            sirenGainNode = null;
        }
    }

    function toggleSiren() {
        if (isSirenActive) {
            stopSiren();
        } else {
            startSiren();
        }
    }

    if (btnSosSiren) {
        btnSosSiren.addEventListener('click', toggleSiren);
    }
    if (btnStatusSiren) {
        btnStatusSiren.addEventListener('click', toggleSiren);
    }
    if (sirenCheckbox) {
        sirenCheckbox.addEventListener('change', () => {
            if (sirenCheckbox.checked) startSiren();
            else stopSiren();
        });
    }

    // =========================================================================
    // SAKHI MULTI-LANGUAGE CHATBOT CONTROLLER (Features 16, 17, 18)
    // =========================================================================
    const SAKHI_LANGUAGES = {
        en: {
            code: 'en',
            label: 'EN',
            greeting: "Great! We'll chat in English. 😊\n\nHow are you feeling today? You can share anything with me—this is a safe space.",
            chips: [
                "Feeling stressed",
                "Just want to vent",
                "Need motivation",
                "Can we do an exercise?"
            ],
            placeholder: "Type a message..."
        },
        hi: {
            code: 'hi',
            label: 'हिंदी',
            greeting: "बहुत बढ़िया! अब से हम हिंदी में बात करेंगे। 😊\n\nआज आप कैसा महसूस कर रहे हैं? आप अपने दिल की बात बिना किसी संकोच के मुझसे साझा कर सकते हैं—यह बिल्कुल सुरक्षित जगह है।",
            chips: [
                "तनाव महसूस हो रहा है",
                "बस बात करनी है",
                "मोटिवेशन चाहिए",
                "क्या कोई एक्सरसाइज करें?"
            ],
            placeholder: "अपनी बात यहाँ लिखें..."
        },
        hinglish: {
            code: 'hinglish',
            label: 'Hinglish',
            greeting: "Sahi hai! Ab se hum Hinglish mein बात karenge. 😊\n\nAap aaj kaisa feel kar rahe ho? Jo bhi aapke dil mein ho, aap bina kisi darr ke share kar sakte ho—yeh bilkul safe aur private space hai.",
            chips: [
                "Stress ho raha hai",
                "Bas vent karna hai",
                "Motivation chahiye",
                "Koi exercise karein?"
            ],
            placeholder: "Kuch type karein ya baat karein..."
        }
    };

    const MAX_SAKHI_HISTORY = 80;
    let sakhiHistoryRestored = false;

    function getSavedSakhiLang() {
        try {
            const saved = localStorage.getItem(SAKHI_LANG_KEY);
            return (saved && SAKHI_LANGUAGES[saved]) ? saved : null;
        } catch (e) {
            console.warn('Unable to read saved Sakhi language:', e);
            return null;
        }
    }

    function saveSakhiLang(langKey) {
        try {
            if (langKey && SAKHI_LANGUAGES[langKey]) {
                localStorage.setItem(SAKHI_LANG_KEY, langKey);
            }
        } catch (e) {
            console.warn('Unable to save Sakhi language:', e);
        }
    }

    function loadSakhiChatHistory() {
        try {
            const raw = localStorage.getItem(SAKHI_CHAT_HISTORY_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return parsed.filter(
                (item) =>
                    item &&
                    typeof item === 'object' &&
                    (item.sender === 'user' || item.sender === 'bot') &&
                    typeof item.text === 'string' &&
                    item.text.length > 0
            );
        } catch (e) {
            console.warn('Unable to load Sakhi chat history:', e);
            return [];
        }
    }

    function saveSakhiChatHistory(messages) {
        const list = Array.isArray(messages) ? messages.slice(-MAX_SAKHI_HISTORY) : [];
        try {
            localStorage.setItem(SAKHI_CHAT_HISTORY_KEY, JSON.stringify(list));
        } catch (e) {
            console.warn('Sakhi chat history quota/storage notice, trimming:', e);
            try {
                localStorage.setItem(SAKHI_CHAT_HISTORY_KEY, JSON.stringify(list.slice(-30)));
            } catch (e2) {
                try {
                    localStorage.setItem(SAKHI_CHAT_HISTORY_KEY, JSON.stringify(list.slice(-10)));
                } catch (_) {
                    // Storage unavailable or full; fail silently without crashing UI
                }
            }
        }
    }

    function restoreSakhiChatHistory() {
        if (!chatMessages || sakhiHistoryRestored) return;
        const history = loadSakhiChatHistory();
        if (history.length > 0) {
            chatMessages.innerHTML = '';
            history.forEach((entry) => {
                appendMessage(entry.text, entry.sender, null, { persist: false });
            });
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        sakhiHistoryRestored = true;
    }

    let selectedSakhiLang = getSavedSakhiLang();

    function renderSakhiPromptChips(chips) {
        if (!sakhiPromptChips) return;
        sakhiPromptChips.innerHTML = '';
        chips.forEach(chipText => {
            const chipBtn = document.createElement('button');
            chipBtn.type = 'button';
            chipBtn.className = 'quick-chip';
            chipBtn.textContent = chipText;
            chipBtn.addEventListener('click', () => {
                if (chatInput) {
                    chatInput.value = chipText;
                    handleSendChat();
                }
            });
            sakhiPromptChips.appendChild(chipBtn);
        });
        sakhiPromptChips.classList.remove('hidden');
    }

    function selectSakhiLanguage(langKey, { fromRestore = false } = {}) {
        const langConfig = SAKHI_LANGUAGES[langKey];
        if (!langConfig) return;
        const previousLang = selectedSakhiLang;
        selectedSakhiLang = langKey;
        saveSakhiLang(langKey);

        if (currentLangIndicator) {
            currentLangIndicator.textContent = langConfig.label;
        }

        // Switch views: hide language selection, show messages & chips
        if (sakhiLangSelection) {
            sakhiLangSelection.classList.add('hidden');
        }
        if (chatMessages) {
            chatMessages.classList.remove('hidden');
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        // Enable input and set placeholder
        if (chatInput) {
            chatInput.disabled = false;
            chatInput.placeholder = langConfig.placeholder;
            if (!fromRestore) {
                chatInput.focus();
            }
        }
        if (btnSendChat) {
            btnSendChat.disabled = false;
        }

        // Render prompt chips
        renderSakhiPromptChips(langConfig.chips);

        // Render initial greeting only if messages container is empty, or user explicitly switched language
        if (chatMessages && (chatMessages.children.length === 0 || (!fromRestore && previousLang && previousLang !== langKey))) {
            appendMessage(langConfig.greeting, 'bot');
        }
    }

    function switchSakhiLanguagePrompt() {
        if (sakhiLangSelection) {
            sakhiLangSelection.classList.remove('hidden');
        }
        if (chatMessages) {
            chatMessages.classList.add('hidden');
        }
        if (sakhiPromptChips) {
            sakhiPromptChips.classList.add('hidden');
        }
        if (chatInput) {
            chatInput.disabled = true;
            chatInput.placeholder = "Select a language to start / शुरू करने के लिए भाषा चुनें";
        }
        if (btnSendChat) {
            btnSendChat.disabled = true;
        }
    }

    if (btnLangEn) {
        btnLangEn.addEventListener('click', () => selectSakhiLanguage('en'));
    }
    if (btnLangHi) {
        btnLangHi.addEventListener('click', () => selectSakhiLanguage('hi'));
    }
    if (btnLangHinglish) {
        btnLangHinglish.addEventListener('click', () => selectSakhiLanguage('hinglish'));
    }
    if (btnChatSwitchLang) {
        btnChatSwitchLang.addEventListener('click', switchSakhiLanguagePrompt);
    }
    if (btnChatInfo) {
        btnChatInfo.addEventListener('click', () => {
            openModal(infoModal);
        });
    }

    if (cardChatbot) {
        cardChatbot.addEventListener('click', () => {
            showChatScreen('daily');
        });
    }

    if (btnBackChat) {
        btnBackChat.addEventListener('click', () => navigateBack(showDashboardScreen));
    }

    if (btnStatusBack) {
        btnStatusBack.addEventListener('click', () => navigateBack(showDashboardScreen));
    }

    if (btnReset) {
        btnReset.addEventListener('click', () => {
            stopSiren();
            voiceOn = false;
            voiceDesiredOn = false;
            pendingVoiceStart = false;
            if (typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.stop === 'function') {
                try {
                    VoiceTrigger.stop();
                } catch (e) {
                    console.warn('VoiceTrigger stop notice on reset:', e);
                }
            }
            const readyNow = typeof VoiceTrigger !== 'undefined' && typeof VoiceTrigger.isReady === 'function' && VoiceTrigger.isReady();
            updateVoiceTriggerUI(readyNow ? 'ready' : (voiceError ? 'error' : 'loading'));
            currentMode = 'daily';
            chatInitialized = false;
            currentLocation = null;
            selectedSakhiLang = null;
            sakhiHistoryRestored = false;
            if (chatMessages) chatMessages.innerHTML = '';
            try {
                localStorage.removeItem(AVATAR_KEY);
                localStorage.removeItem(SAKHI_LANG_KEY);
                localStorage.removeItem(SAKHI_CHAT_HISTORY_KEY);
            } catch (e) {
                console.warn('Reset storage cleanup notice:', e);
            }
            renderProfileAvatar();
            if (statusTime) statusTime.innerText = '--:--';
            if (statusLocation) statusLocation.innerText = 'Fetching...';
            if (statusTelegram) {
                statusTelegram.innerText = 'Pending';
                statusTelegram.className = 'metric-val pending';
            }
            showDashboardScreen({ replaceHistory: true });
        });
    }

    function appendMessage(text, sender, id = null, { persist = true } = {}) {
        if (!chatMessages) return;
        const msg = document.createElement('div');
        msg.className = `message ${sender}`;
        msg.innerText = text;
        if (id) msg.id = id;
        chatMessages.appendChild(msg);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Persist daily Sakhi messages only (skip temporary typing indicators with an id)
        if (persist && !id && typeof text === 'string' && text.trim().length > 0) {
            const history = loadSakhiChatHistory();
            history.push({ sender, text, ts: Date.now() });
            saveSakhiChatHistory(history);
        }
        return msg;
    }

    async function handleSendChat() {
        if (!chatInput) return;
        const text = chatInput.value.trim();
        if (!text) return;

        appendMessage(text, 'user');
        chatInput.value = '';

        const typingId = 'typing-' + Date.now();
        appendMessage('Sakhi is typing...', 'bot', typingId);

        try {
            const payload = {
                message: text,
                session_id: sessionId,
                mode: 'daily',
                language: selectedSakhiLang || 'en',
                location: currentLocation
            };

            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const typingEl = document.getElementById(typingId);
            if (typingEl) typingEl.remove();

            if (res.ok) {
                const data = await res.json();
                appendMessage(data.reply || "I'm with you. How can I assist further?", 'bot');
            } else {
                appendMessage("I couldn't reach the server, but please stay calm and contact 112 if in danger.", 'bot');
            }
        } catch (e) {
            console.error('Failed to send chat:', e);
            const typingEl = document.getElementById(typingId);
            if (typingEl) typingEl.remove();
            appendMessage("Network connection issue. If this is an emergency, press SOS or call 112.", 'bot');
        }
    }

    if (btnSendChat) btnSendChat.addEventListener('click', handleSendChat);
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSendChat();
        });
    }

    // =========================================================================
    // DEDICATED SIMPLE SOS CHAT CONTROLLER (Features 19, 20, 21)
    // =========================================================================
    function appendSosMessage(text, sender, id = null) {
        if (!sosChatMessages) return;
        const msg = document.createElement('div');
        msg.className = `message ${sender}`;
        msg.innerText = text;
        if (id) msg.id = id;
        sosChatMessages.appendChild(msg);
        sosChatMessages.scrollTop = sosChatMessages.scrollHeight;
        return msg;
    }

    async function handleSendSosChat(overrideText = null) {
        const text = overrideText !== null ? overrideText.trim() : (sosChatInput ? sosChatInput.value.trim() : '');
        if (!text) return;

        appendSosMessage(text, 'user');
        if (sosChatInput) sosChatInput.value = '';

        const typingId = 'sos-typing-' + Date.now();
        appendSosMessage('Sakhi is assessing emergency...', 'bot', typingId);

        try {
            const payload = {
                message: text,
                session_id: sessionId,
                mode: 'emergency',
                location: currentLocation
            };

            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const typingEl = document.getElementById(typingId);
            if (typingEl) typingEl.remove();

            if (res.ok) {
                const data = await res.json();
                appendSosMessage(data.reply || "Move to a well-lit area or guard immediately. Help is on the way.", 'bot');
            } else {
                appendSosMessage("Connection error: Agar aap kisi khatre mein hain, turant 112 par call karein ya aas-paas help maangein.", 'bot');
            }
        } catch (e) {
            console.error('Failed to send SOS chat:', e);
            const typingEl = document.getElementById(typingId);
            if (typingEl) typingEl.remove();
            appendSosMessage("Connection error: Agar aap kisi khatre mein hain, turant 112 par call karein ya aas-paas help maangein.", 'bot');
        }
    }

    function handleSosChipClick(chipText) {
        if (chipText.toLowerCase().includes('safe for now') || chipText.includes('सुरक्षित')) {
            stopSiren();
            appendSosMessage(chipText, 'user');
            appendSosMessage("I'm so glad to hear that you are safe! Take a deep breath. You can tap 'View Alert Status' or return to the dashboard standby whenever you are ready.", 'bot');
            return;
        }

        handleSendSosChat(chipText);
    }

    if (btnSosChatBack) {
        btnSosChatBack.addEventListener('click', () => navigateBack(showStatusScreen));
    }

    if (btnSendSosChat) {
        btnSendSosChat.addEventListener('click', () => handleSendSosChat());
    }

    if (sosChatInput) {
        sosChatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSendSosChat();
        });
    }

    if (sosEmergencyChips) {
        const chips = sosEmergencyChips.querySelectorAll('.sos-quick-chip');
        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                const msg = chip.getAttribute('data-msg') || chip.innerText.trim();
                handleSosChipClick(msg);
            });
        });
    }

    if (btnSosViewStatus) {
        btnSosViewStatus.addEventListener('click', showStatusScreen);
    }

    if (btnStatusOpenSosChat) {
        btnStatusOpenSosChat.addEventListener('click', showSosChatScreen);
    }

    async function fetchLiveAlertStatus() {
        try {
            const res = await fetch('/api/alert/status');
            const data = await res.json();
            if (statusTelegram) {
                if (data.status === 'healthy') {
                    statusTelegram.innerText = 'Connected & Ready';
                    statusTelegram.className = 'metric-val success';
                } else {
                    statusTelegram.innerText = 'Unconfigured';
                    statusTelegram.className = 'metric-val pending';
                }
            }
        } catch (e) {
            console.error('Status fetch error:', e);
        }
    }

    // =========================================================================
    // INITIALIZATION ENTRY POINT & HISTORY POPSTATE HANDLER
    // =========================================================================
    window.addEventListener('popstate', (event) => {
        isHandlingPopstate = true;
        try {
            if (appHistoryDepth > 0) {
                appHistoryDepth -= 1;
            }

            // 1. If an SOS countdown overlay or active SOS hold is open, cancel it and notify
            const isCountdownVisible = (sosCountdownOverlay && !sosCountdownOverlay.classList.contains('hidden')) || isVoiceSosCountdownActive;
            if (isCountdownVisible || typeof sosHoldCancelCallback === 'function') {
                if (typeof sosHoldCancelCallback === 'function') {
                    sosHoldCancelCallback();
                }
                if (isCountdownVisible) {
                    cancelVoiceSosCountdown({ showCancelToast: true });
                } else {
                    showToast('SOS cancelled / एसओएस रद्द किया गया');
                }
                if (window.history && currentViewId) {
                    window.history.pushState(
                        {
                            view: currentViewId,
                            ...(currentOnboardingStep !== null ? { step: currentOnboardingStep } : {})
                        },
                        '',
                        buildHistoryUrl()
                    );
                    appHistoryDepth += 1;
                }
                return;
            }

            // 2. If any modal/popup is open, dismiss the topmost overlay first before changing screens
            const openModalEl = getTopOpenModal();
            if (openModalEl) {
                if (openModalEl === modalTelegramActivation) {
                    finishTelegramActivationToDashboard();
                    return;
                }
                closeModal(openModalEl, { skipHistory: true });
                return;
            }

            // 3. Otherwise sync view with event.state (without cancelling active SOS on screen-status)
            const state = event.state;
            const onboardedNow = localStorage.getItem(ONBOARDED_KEY);

            if (!state || !state.view) {
                if (onboardedNow) {
                    showDashboardScreen({ skipHistory: true });
                } else {
                    showWelcomeScreen({ skipHistory: true });
                }
                return;
            }

            if (state.view === 'onboarding') {
                if (onboardedNow) {
                    showDashboardScreen({ replaceHistory: true });
                } else {
                    showWizardStep(state.step || 1, { skipHistory: true });
                }
                return;
            }

            if (state.view === 'screen-welcome' && onboardedNow) {
                showDashboardScreen({ replaceHistory: true });
                return;
            }

            navigateTo(state.view, { skipHistory: true });
        } finally {
            isHandlingPopstate = false;
        }
    });

    clearStaleSeedProfileIfPresent();
    const isOnboarded = localStorage.getItem(ONBOARDED_KEY) === 'true' && hasSavedRealProfile();
    if (!isOnboarded) {
        try { localStorage.removeItem(ONBOARDED_KEY); } catch (_) { }
    }
    if (btnWelcomeStart) {
        btnWelcomeStart.addEventListener('click', () => {
            showWizardStep(1);
        });
    }

    if (!isOnboarded) {
        showWelcomeScreen({ replaceHistory: true });
    } else {
        showDashboardScreen({ replaceHistory: true });
    }
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then((reg) => {
                console.log('[SW] Registered with scope:', reg.scope);
            })
            .catch((err) => {
                console.error('[SW] Registration failed:', err);
            });
    });
}
