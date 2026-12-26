import type { Language } from '../types';

export interface StepCopy {
  number: string;
  title: string;
  description: string;
}

export interface TranslationDictionary {
  brand: {
    name: string;
    secondaryName: string;
    tagline: string;
    missionPlaceholder: string;
  };
  language: {
    label: string;
    hindi: string;
    english: string;
    switchToHindi: string;
    switchToEnglish: string;
  };
  nav: {
    home: string;
    submitJigyasa: string;
    findSamadhan: string;
    sabhiSamadhan: string;
    about: string;
    contact: string;
    openMenu: string;
    closeMenu: string;
  };
  footer: {
    missionHeading: string;
    description: string;
    tagline: string;
    navigationHeading: string;
    links: {
      home: string;
      submitJigyasa: string;
      searchSamadhan: string;
      allSamadhan: string;
      aboutUs: string;
    };
    contactHeading: string;
    contactUnavailable: string;
    connectHeading: string;
    instagramLabel: string;
    instagramAriaLabel: string;
    copyrightName: string;
    allRightsReserved: string;
    adminLogin: string;
  };
  admin: {
    cmsSubtitle: string;
    badge: string;
    returnToSite: string;
    nav: {
      dashboard: string;
      submissions: string;
      sessions: string;
      qaManagement: string;
      qaNew: string;
      qaBulk: string;
      drafts: string;
      settings: string;
      logout: string;
    };
    titles: {
      login: string;
      dashboard: string;
      submissions: string;
      submissionDetail: string;
      submissionsPrint: string;
      sessions: string;
      sessionNew: string;
      sessionDetail: string;
      qaNew: string;
      qaBulk: string;
      drafts: string;
      settings: string;
    };
    statuses: {
      all: string;
      pending: string;
      reviewed: string;
      shortlisted: string;
      answered: string;
      archived: string;
      published: string;
      draft: string;
    };
    login: {
      heading: string;
      subtitle: string;
      usernameLabel: string;
      usernamePlaceholder: string;
      passwordLabel: string;
      passwordPlaceholder: string;
      showPassword: string;
      hidePassword: string;
      signInButton: string;
      demoNote: string;
      backToPublic: string;
      errors: {
        usernameRequired: string;
        passwordRequired: string;
      };
    };
    dashboard: {
      kpiTotalSubmissions: string;
      kpiTotalSubmissionsSub: string;
      kpiPendingSubmissions: string;
      kpiPendingSubmissionsSub: string;
      kpiPublishedAnswers: string;
      kpiPublishedAnswersSub: string;
      kpiDraftAnswers: string;
      kpiDraftAnswersSub: string;
      quickActionsHeading: string;
      newSessionCta: string;
      reviewSubmissionsCta: string;
      recentActivityHeading: string;
      recentActivitySubtitle: string;
      colId: string;
      colQuestion: string;
      colCategory: string;
      colStatus: string;
      colDate: string;
      colAction: string;
      viewAction: string;
    };
    submissions: {
      searchPlaceholder: string;
      allCategories: string;
      selectedCountLabel: string;
      bulkPrintActionLabel: string;
      clearSelection: string;
      bulkPrintButton: string;
      printSelectedMobile: string;
      selectAllAria: string;
      selectRowAria: string;
      colSubmitter: string;
      colQuestionPreview: string;
      colCategory: string;
      colDate: string;
      colStatus: string;
      colActions: string;
      viewLabel: string;
      printLabel: string;
      emptyTitle: string;
      emptyDescription: string;
      resetFilters: string;
    };
    submissionDetail: {
      backToList: string;
      submittedOn: string;
      submitterName: string;
      addressCity: string;
      category: string;
      phone: string;
      email: string;
      notProvided: string;
      fullQuestionHeading: string;
      internalNoteLabel: string;
      internalNotePlaceholder: string;
      saveNoteButton: string;
      noteSavedMessage: string;
      printButton: string;
      convertToDraftButton: string;
      markReviewedButton: string;
      markedReviewedBanner: string;
      alreadyReviewedButton: string;
      notFoundTitle: string;
      notFoundDescription: string;
    };
    print: {
      backToSubmissions: string;
      selectedIndicator: string;
      printButton: string;
      sheetSubtitle: string;
      batchIdLabel: string;
      printDateLabel: string;
      totalCountLabel: string;
      submitterLabel: string;
      referenceLabel: string;
      categoryLabel: string;
      questionLabel: string;
      notesBoxLabel: string;
      emptyNotice: string;
    };
  };
  common: {
    placeholderNotice: string;
    routeLabel: string;
    verifiedBadge: string;
    draftBadge: string;
    publishedBadge: string;
    backToHome: string;
    notFoundTitle: string;
    notFoundDescription: string;
    quickLinks: string;
    readAnswer: string;
    portraitPlaceholderTitle: string;
    portraitPlaceholderSubtitle: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    searchHeading: string;
    searchPlaceholder: string;
    searchButton: string;
    suggestedTopicsLabel: string;
    howItWorksHeading: string;
    howItWorksSubtitle: string;
    howItWorksSteps: [StepCopy, StepCopy, StepCopy];
    recentHeading: string;
    recentSubtitle: string;
    viewAllSamadhan: string;
    punyarjakHeading: string;
    punyarjakSubtitle: string;
  };
  about: {
    eyebrow: string;
    title: string;
    introParagraph1: string;
    introParagraph2: string;
    archiveSinceLabel: string;
    archiveSinceValue: string;
    verificationHeading: string;
    verificationSubtitle: string;
    verificationSteps: [StepCopy, StepCopy, StepCopy];
    ctaHeading: string;
    ctaDescription: string;
  };
  submit: {
    title: string;
    subtitle: string;
    noLoginNotice: string;
    fields: {
      fullName: string;
      fullNamePlaceholder: string;
      address: string;
      addressPlaceholder: string;
      category: string;
      categoryPlaceholder: string;
      question: string;
      questionPlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      email: string;
      emailPlaceholder: string;
    };
    optionalTag: string;
    requiredTag: string;
    charCountSuffix: string;
    submitButton: string;
    submittingButton: string;
    errors: {
      fullNameRequired: string;
      fullNameShort: string;
      addressRequired: string;
      categoryRequired: string;
      questionRequired: string;
      questionShort: string;
      questionMax: string;
      phoneInvalid: string;
      emailInvalid: string;
    };
  };
  submitSuccess: {
    heading: string;
    subtitle: string;
    referenceLabel: string;
    whatNextHeading: string;
    whatNextPoints: [string, string, string];
    primaryCta: string;
    secondaryCta: string;
  };
  samadhan: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    filtersTitle: string;
    openFiltersButton: string;
    closeFiltersLabel: string;
    applyFiltersButton: string;
    clearFilters: string;
    allCategories: string;
    categoryLabel: string;
    sessionLabel: string;
    allSessions: string;
    dateRangeLabel: string;
    dateFromLabel: string;
    dateToLabel: string;
    showingCount: string;
    resultsSingular: string;
    resultsPlural: string;
    loadingLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    emptySubmitCta: string;
    errorTitle: string;
    errorDescription: string;
    retryButton: string;
    previousPage: string;
    nextPage: string;
    pageOf: string;
  };
  detail: {
    breadcrumbRoot: string;
    publishedOn: string;
    sessionLabel: string;
    watchClipLabel: string;
    playFromButton: string;
    videoPlaceholderNote: string;
    writtenAnswerHeading: string;
    editorialNote: string;
    relatedHeading: string;
    notFoundHeading: string;
    notFoundText: string;
    backToSamadhan: string;
  };
  sabhiSamadhan: {
    title: string;
    subtitle: string;
    totalSessionsSingular: string;
    totalSessionsPlural: string;
    questionSingular: string;
    questionPlural: string;
    noQuestionsCount: string;
    openSessionCta: string;
    loadingSessions: string;
    emptyTitle: string;
    emptyDescription: string;
    errorTitle: string;
    errorDescription: string;
    retryButton: string;
    previousPage: string;
    nextPage: string;
    pageOf: string;
    detail: {
      breadcrumbRoot: string;
      backToList: string;
      sessionDateLabel: string;
      questionsCountLabel: string;
      watchFullVideo: string;
      questionHeadingPrefix: string;
      answerHeading: string;
      unansweredFallback: string;
      watchClipLink: string;
      loadingSession: string;
      loadMoreQuestions: string;
      loadingMoreQuestions: string;
      allQuestionsLoadedPrefix: string;
      allQuestionsLoadedSuffix: string;
      emptyQuestionsTitle: string;
      emptyQuestionsDescription: string;
      notFoundTitle: string;
      notFoundDescription: string;
      errorTitle: string;
      errorDescription: string;
    };
  };
  pages: {
    home: { title: string; description: string };
    about: { title: string; description: string };
    submit: { title: string; description: string };
    submitSuccess: { title: string; description: string };
    samadhan: { title: string; description: string };
    samadhanDetail: { title: string; description: string };
    sabhiSamadhan: { title: string; description: string };
    sabhiSamadhanDetail: { title: string; description: string };
    adminLogin: { title: string; description: string };
    adminDashboard: { title: string; description: string };
    adminSubmissions: { title: string; description: string };
    adminSubmissionDetail: { title: string; description: string };
    adminSubmissionsPrint: { title: string; description: string };
    adminSessions: { title: string; description: string };
    adminSessionNew: { title: string; description: string };
    adminSessionDetail: { title: string; description: string };
    adminQANew: { title: string; description: string };
    adminQABulk: { title: string; description: string };
    adminDrafts: { title: string; description: string };
    adminSettings: { title: string; description: string };
  };
}

export const translations: Record<Language, TranslationDictionary> = {
  hi: {
    brand: {
      name: 'जिज्ञासा समाधान',
      secondaryName: 'Jigyasa Samadhan',
      tagline: 'द्विभाषी प्रश्नोत्तर ज्ञान संग्रहालय',
      missionPlaceholder:
        '[प्लेसहोल्डर] जिज्ञासा समाधान अक्टूबर 2026 से आयोजित सत्यापित प्रश्नोत्तर सत्रों का एक सुव्यवस्थित द्विभाषी ज्ञान संग्रहालय है।',
    },
    language: {
      label: 'भाषा चुनें',
      hindi: 'हिंदी',
      english: 'EN',
      switchToHindi: 'हिंदी में देखें',
      switchToEnglish: 'Switch to English',
    },
    nav: {
      home: 'मुख्य पृष्ठ',
      submitJigyasa: 'जिज्ञासा भेजें',
      findSamadhan: 'समाधान खोजें',
      sabhiSamadhan: 'सभी समाधान',
      about: 'परिचय',
      contact: 'संपर्क',
      openMenu: 'मेनू खोलें',
      closeMenu: 'मेनू बंद करें',
    },
    footer: {
      missionHeading: 'संस्थागत उद्देश्य',
      description:
        'जिज्ञासा समाधान अक्टूबर 2026 से आयोजित सत्यापित प्रश्नोत्तर सत्रों का एक सुव्यवस्थित द्विभाषी ज्ञान संग्रह है।',
      tagline: 'जिज्ञासा से समाधान तक',
      navigationHeading: 'मुख्य अनुभाग',
      links: {
        home: 'मुख्य पृष्ठ',
        submitJigyasa: 'जिज्ञासा भेजें',
        searchSamadhan: 'समाधान खोजें',
        allSamadhan: 'सभी समाधान',
        aboutUs: 'परिचय',
      },
      contactHeading: 'संपर्क सूत्र',
      contactUnavailable: 'संपर्क संबंधी जानकारी जल्द उपलब्ध होगी।',
      connectHeading: 'जुड़ें',
      instagramLabel: 'इंस्टाग्राम',
      instagramAriaLabel: 'इंस्टाग्राम पर जुड़ें (नई टैब में खुलेगा)',
      copyrightName: 'जिज्ञासा समाधान',
      allRightsReserved: 'सर्वाधिकार सुरक्षित।',
      adminLogin: 'प्रशासन लॉगिन',
    },
    admin: {
      cmsSubtitle: 'संपादकीय प्रबंधन प्रणाली',
      badge: 'प्रशासक',
      returnToSite: 'सार्वजनिक पोर्टल पर लौटें',
      nav: {
        dashboard: 'डैशबोर्ड',
        submissions: 'प्राप्त जिज्ञासाएँ',
        sessions: 'सत्र प्रबंधन',
        qaManagement: 'प्रश्नोत्तर प्रबंधन',
        qaNew: 'नया प्रश्नोत्तर',
        qaBulk: 'थोक प्रविष्टि',
        drafts: 'प्रारूप (ड्राफ्ट)',
        settings: 'सेटिंग्स',
        logout: 'लॉगआउट',
      },
      titles: {
        login: 'प्रशासन लॉगिन',
        dashboard: 'डैशबोर्ड',
        submissions: 'प्राप्त जिज्ञासाएँ',
        submissionDetail: 'जिज्ञासा विवरण',
        submissionsPrint: 'जिज्ञासा मुद्रण दृश्य',
        sessions: 'सत्र सूची',
        sessionNew: 'नया सत्र जोड़ें',
        sessionDetail: 'सत्र विवरण',
        qaNew: 'नया प्रश्नोत्तर संपादक',
        qaBulk: 'थोक प्रश्नोत्तर प्रविष्टि',
        drafts: 'प्रारूप संग्रह',
        settings: 'प्रणाली सेटिंग्स',
      },
      statuses: {
        all: 'सभी',
        pending: 'लंबित',
        reviewed: 'समीक्षित',
        shortlisted: 'चयनित',
        answered: 'उत्तरित',
        archived: 'संग्रहीत',
        published: 'प्रकाशित',
        draft: 'प्रारूप',
      },
      login: {
        heading: 'प्रशासन पोर्टल',
        subtitle: 'संपादकीय कार्यक्षेत्र में प्रवेश करने के लिए लॉगिन करें।',
        usernameLabel: 'ईमेल पता',
        usernamePlaceholder: 'admin@jigyasasamadhan.org',
        passwordLabel: 'पासवर्ड',
        passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
        showPassword: 'पासवर्ड दिखाएँ',
        hidePassword: 'पासवर्ड छिपाएँ',
        signInButton: 'साइन इन करें',
        demoNote: '',
        backToPublic: '← सार्वजनिक वेबसाइट पर लौटें',
        errors: {
          usernameRequired: 'कृपया अपना ईमेल पता दर्ज करें।',
          passwordRequired: 'कृपया पासवर्ड दर्ज करें।',
        },
      },
      dashboard: {
        kpiTotalSubmissions: 'कुल प्राप्त जिज्ञासाएँ',
        kpiTotalSubmissionsSub: 'संग्रह में दर्ज सभी प्रश्न',
        kpiPendingSubmissions: 'लंबित जिज्ञासाएँ',
        kpiPendingSubmissionsSub: 'समीक्षा की प्रतीक्षा में',
        kpiPublishedAnswers: 'प्रकाशित समाधान',
        kpiPublishedAnswersSub: 'सार्वजनिक पोर्टल पर सत्यापित',
        kpiDraftAnswers: 'प्रारूप (ड्राफ्ट) उत्तर',
        kpiDraftAnswersSub: 'प्रकाशन हेतु समीक्षाधीन',
        quickActionsHeading: 'त्वरित कार्य',
        newSessionCta: '+ नया सत्र',
        reviewSubmissionsCta: 'जिज्ञासाओं की समीक्षा करें',
        recentActivityHeading: 'नवीनतम संपादकीय गतिविधि',
        recentActivitySubtitle: 'हाल की प्राप्त जिज्ञासाएँ और प्रकाशन प्रविष्टियाँ',
        colId: 'संदर्भ आईडी',
        colQuestion: 'प्रश्न / विषय',
        colCategory: 'श्रेणी',
        colStatus: 'स्थिति',
        colDate: 'तिथि',
        colAction: 'कार्य',
        viewAction: 'देखें →',
      },
      submissions: {
        searchPlaceholder: 'नाम, नगर या प्रश्न पाठ से खोजें...',
        allCategories: 'सभी श्रेणियाँ',
        selectedCountLabel: 'चयनित',
        bulkPrintActionLabel: 'चयनित का थोक मुद्रण',
        clearSelection: 'चयन हटाएँ',
        bulkPrintButton: 'चयनित मुद्रित करें',
        printSelectedMobile: 'चयनित मुद्रित करें',
        selectAllAria: 'सभी जिज्ञासाएँ चुनें',
        selectRowAria: 'जिज्ञासा चुनें',
        colSubmitter: 'प्रेषक का नाम एवं नगर',
        colQuestionPreview: 'प्रश्न का पूर्वावलोकन',
        colCategory: 'श्रेणी',
        colDate: 'तिथि',
        colStatus: 'स्थिति',
        colActions: 'कार्य',
        viewLabel: 'देखें',
        printLabel: 'मुद्रण',
        emptyTitle: 'इस फ़िल्टर से कोई जिज्ञासा नहीं मिली',
        emptyDescription: 'कृपया खोज शब्द बदलें या सभी फ़िल्टर रीसेट करें।',
        resetFilters: 'फ़िल्टर रीसेट करें',
      },
      submissionDetail: {
        backToList: '← प्राप्त जिज्ञासाएँ',
        submittedOn: 'प्राप्ति तिथि',
        submitterName: 'प्रेषक का नाम',
        addressCity: 'पता / नगर',
        category: 'श्रेणी',
        phone: 'फ़ोन / व्हाट्सऐप',
        email: 'ईमेल पता',
        notProvided: 'उपलब्ध नहीं',
        fullQuestionHeading: 'पूर्ण प्रश्न पाठ',
        internalNoteLabel: 'आंतरिक संपादकीय टिप्पणी (वैकल्पिक)',
        internalNotePlaceholder: 'केवल संपादकीय दल के संदर्भ हेतु टिप्पणी लिखें...',
        saveNoteButton: 'टिप्पणी सहेजें',
        noteSavedMessage: 'टिप्पणी सहेजी गई',
        printButton: 'जिज्ञासा मुद्रित करें',
        convertToDraftButton: 'प्रारूप प्रश्नोत्तर में बदलें',
        markReviewedButton: 'समीक्षित चिह्नित करें',
        markedReviewedBanner: 'स्थिति सफलतापूर्वक “समीक्षित” के रूप में अद्यतन की गई।',
        alreadyReviewedButton: 'समीक्षित चिह्नित है',
        notFoundTitle: 'जिज्ञासा प्राप्त नहीं हुई',
        notFoundDescription: 'अनुरोधित जिज्ञासा आईडी वर्तमान सूची में उपलब्ध नहीं है।',
      },
      print: {
        backToSubmissions: '← प्राप्त जिज्ञासाओं पर लौटें',
        selectedIndicator: 'मुद्रण हेतु चयनित जिज्ञासाएँ',
        printButton: 'सभी मुद्रित करें / PDF सहेजें',
        sheetSubtitle: 'संपादकीय सत्र मुद्रण पत्रक (A4)',
        batchIdLabel: 'बैच आईडी',
        printDateLabel: 'मुद्रण तिथि',
        totalCountLabel: 'कुल प्रश्न',
        submitterLabel: 'प्रेषक एवं नगर',
        referenceLabel: 'संदर्भ संख्या',
        categoryLabel: 'श्रेणी',
        questionLabel: 'जिज्ञासा',
        notesBoxLabel: 'Notes / समाधान संकेत:',
        emptyNotice: 'मुद्रण के लिए कोई जिज्ञासा चयनित नहीं है।',
      },
    },
    common: {
      placeholderNotice:
        'संरचनात्मक प्लेसहोल्डर पृष्ठ — इस अनुभाग का पूर्ण इंटरफ़ेस अगले चरण में निर्मित किया जाएगा।',
      routeLabel: 'सक्रिय मार्ग',
      verifiedBadge: 'प्रमाणित',
      draftBadge: 'प्रारूप',
      publishedBadge: 'प्रकाशित',
      backToHome: 'मुख्य पृष्ठ पर लौटें',
      notFoundTitle: 'पृष्ठ उपलब्ध नहीं है',
      notFoundDescription:
        'आपके द्वारा खोजा गया पृष्ठ इस संग्रहालय में उपलब्ध नहीं है।',
      quickLinks: 'संबंधित अनुभाग',
      readAnswer: 'उत्तर पढ़ें →',
      portraitPlaceholderTitle: 'आधिकारिक छायाचित्र प्लेसहोल्डर',
      portraitPlaceholderSubtitle: 'अक्टूबर 2026 से संरक्षित संग्रह',
    },
    home: {
      eyebrow: 'प्रमाणित प्रश्नोत्तर ज्ञान संग्रहालय',
      heroTitle: 'जिज्ञासा से प्रमाणित समाधान तक का सुव्यवस्थित मार्ग',
      heroSubtitle:
        'अक्टूबर 2026 से आयोजित सत्रों के संपादकीय रूप से सत्यापित हिंदी व अंग्रेज़ी उत्तर, सटीक वीडियो समय-चिह्न सहित एक ही स्थान पर।',
      primaryCta: 'जिज्ञासा भेजें',
      secondaryCta: 'समाधान खोजें',
      searchHeading: 'प्रमाणित समाधान खोजें',
      searchPlaceholder: 'विषय, प्रश्न या कीवर्ड लिखें...',
      searchButton: 'खोजें',
      suggestedTopicsLabel: 'प्रमुख विषय:',
      howItWorksHeading: 'यह कैसे कार्य करता है',
      howItWorksSubtitle: 'प्रश्न प्रेषण से लेकर प्रमाणित प्रकाशन तक तीन स्पष्ट चरण',
      howItWorksSteps: [
        {
          number: '01',
          title: 'अपनी जिज्ञासा भेजें',
          description:
            'बिना किसी लॉगिन के सरल प्रपत्र द्वारा अपनी श्रेणी चुनकर प्रश्न प्रेषित करें और संदर्भ संख्या प्राप्त करें।',
        },
        {
          number: '02',
          title: 'सत्र एवं संपादकीय सत्यापन',
          description:
            'सत्र में प्रदत्त उत्तर को संपादकीय समिति द्वारा सटीक समय-चिह्न और शुद्ध पाठ के साथ सत्यापित किया जाता है।',
        },
        {
          number: '03',
          title: 'पढ़ें और प्रमाणित क्लिप देखें',
          description:
            'हिंदी या अंग्रेज़ी में लिखित उत्तर पढ़ें और सीधे उसी क्षण का आधिकारिक वीडियो अंश देखें।',
        },
      ],
      recentHeading: 'नवीनतम प्रकाशित समाधान',
      recentSubtitle: 'संपादकीय रूप से सत्यापित एवं समय-चिह्नित हालिया प्रविष्टियाँ',
      viewAllSamadhan: 'सभी समाधान देखें →',
      punyarjakHeading: 'पुण्यार्जक',
      punyarjakSubtitle: 'इस डिजिटल ज्ञान संग्रहालय के निर्माण एवं संचालन में विनम्र सहयोगी',
    },
    about: {
      eyebrow: 'संस्थागत परिचय',
      title: 'जिज्ञासा समाधान संग्रहालय के विषय में',
      introParagraph1:
        'जिज्ञासा समाधान एक समर्पित, गैर-व्यावसायिक एवं प्रमाणित द्विभाषी ज्ञान संग्रहालय है। इसका उद्देश्य अक्टूबर 2026 से आयोजित पूज्य मुनि श्री 108 सुधासागर जी महाराज के जिज्ञासा समाधान सत्रों को सुव्यवस्थित, खोजने योग्य और प्रामाणिक रूप में संरक्षित करना है।',
      introParagraph2:
        '[संस्थागत प्लेसहोल्डर अनुच्छेद] प्रत्येक प्रकाशित उत्तर केवल मूल सत्र की रिकॉर्डिंग और संपादकीय जांच के आधार पर ही जोड़ा जाता है, ताकि पाठकों को बिना किसी भ्रम के सटीक लिखित एवं दृश्य संदर्भ उपलब्ध हो सके।',
      archiveSinceLabel: 'संग्रह अवधि',
      archiveSinceValue: 'अक्टूबर 2026 से निरंतर',
      verificationHeading: 'उत्तरों का सत्यापन कैसे होता है',
      verificationSubtitle: 'प्रामाणिकता और स्पष्टता बनाए रखने की तीन-स्तरीय संपादकीय प्रक्रिया',
      verificationSteps: [
        {
          number: '01',
          title: 'सत्र रिकॉर्डिंग एवं लिप्यंतरण',
          description:
            'प्रत्येक सत्र की आधिकारिक यूट्यूब रिकॉर्डिंग से प्रश्न और उत्तर के आरंभ व समाप्ति समय-चिह्न अंकित किए जाते हैं।',
        },
        {
          number: '02',
          title: 'द्विभाषी संपादन एवं मिलान',
          description:
            'संपादकीय दल हिंदी व अंग्रेज़ी पाठ का मूल सत्र से सावधानीपूर्वक मिलान कर प्रारूप तैयार करता है।',
        },
        {
          number: '03',
          title: 'अंतिम स्वीकृति एवं प्रमाणित प्रकाशन',
          description:
            'समीक्षा पूर्ण होने पर प्रविष्टि को “प्रमाणित” चिह्न और संशोधन इतिहास के साथ सार्वजनिक संग्रह में प्रकाशित किया जाता है।',
        },
      ],
      ctaHeading: 'क्या आपके मन में कोई जिज्ञासा है?',
      ctaDescription:
        'पहले से प्रकाशित प्रमाणित उत्तरों में खोजें या अपनी नई जिज्ञासा संपादकीय समीक्षा के लिए प्रेषित करें।',
    },
    submit: {
      title: 'जिज्ञासा भेजें',
      subtitle:
        'अपनी जिज्ञासा स्पष्ट रूप से लिखें। संपादकीय दल प्राप्त प्रश्नों की समीक्षा कर उपयुक्त सत्र हेतु व्यवस्थित करता है।',
      noLoginNotice: 'किसी खाते या लॉगिन की आवश्यकता नहीं है।',
      fields: {
        fullName: 'पूरा नाम',
        fullNamePlaceholder: 'उदा. रमेश कुमार जैन',
        address: 'पता / नगर',
        addressPlaceholder: 'उदा. जयपुर, राजस्थान',
        category: 'प्रश्न की श्रेणी',
        categoryPlaceholder: 'एक श्रेणी चुनें',
        question: 'जिज्ञासा का विवरण',
        questionPlaceholder: 'अपना प्रश्न संक्षिप्त एवं स्पष्ट शब्दों में लिखें...',
        phone: 'फ़ोन / व्हाट्सऐप नंबर',
        phonePlaceholder: 'उदा. +91 98765 43210',
        email: 'ईमेल पता',
        emailPlaceholder: 'उदा. name@example.org',
      },
      optionalTag: 'वैकल्पिक',
      requiredTag: 'आवश्यक',
      charCountSuffix: 'अक्षर',
      submitButton: 'जिज्ञासा प्रेषित करें',
      submittingButton: 'प्रेषित किया जा रहा है...',
      errors: {
        fullNameRequired: 'कृपया अपना पूरा नाम दर्ज करें।',
        fullNameShort: 'नाम कम से कम 2 अक्षरों का होना चाहिए।',
        addressRequired: 'कृपया अपना नगर या पता दर्ज करें।',
        categoryRequired: 'कृपया प्रश्न की एक उपयुक्त श्रेणी चुनें।',
        questionRequired: 'कृपया अपनी जिज्ञासा का विवरण लिखें।',
        questionShort: 'कृपया कम से कम 15 अक्षरों में स्पष्ट प्रश्न लिखें।',
        questionMax: 'प्रश्न अधिकतम 1000 अक्षरों का हो सकता है।',
        phoneInvalid: 'कृपया मान्य फ़ोन नंबर दर्ज करें (10 से 15 अंक)।',
        emailInvalid: 'कृपया मान्य ईमेल पता दर्ज करें।',
      },
    },
    submitSuccess: {
      heading: 'आपकी जिज्ञासा सफलतापूर्वक प्राप्त हुई',
      subtitle:
        'आपका प्रश्न संपादकीय समीक्षा सूची में सुरक्षित रूप से दर्ज कर लिया गया है।',
      referenceLabel: 'संदर्भ संख्या (Reference ID)',
      whatNextHeading: 'आगे क्या होगा?',
      whatNextPoints: [
        'संपादकीय समिति आपकी जिज्ञासा की समीक्षा कर उसे संबंधित विषय श्रेणी में व्यवस्थित करेगी।',
        'आगामी सत्रों में उत्तर प्राप्त होने के बाद उसे सटीक वीडियो समय-चिह्न के साथ सत्यापित किया जाएगा।',
        'प्रकाशन के उपरांत आप “समाधान खोजें” अनुभाग में इसे पढ़ और देख सकेंगे।',
      ],
      primaryCta: 'समाधान खोजें',
      secondaryCta: 'एक और प्रश्न भेजें',
    },
    samadhan: {
      title: 'समाधान खोजें',
      subtitle:
        'श्रेणी, सत्र या तिथि के अनुसार प्रमाणित द्विभाषी उत्तर खोजें।',
      searchPlaceholder: 'प्रश्न, विषय या कीवर्ड खोजें...',
      searchButton: 'खोजें',
      filtersTitle: 'फ़िल्टर',
      openFiltersButton: 'फ़िल्टर',
      closeFiltersLabel: 'फ़िल्टर बंद करें',
      applyFiltersButton: 'परिणाम देखें',
      clearFilters: 'सभी फ़िल्टर हटाएँ',
      allCategories: 'सभी श्रेणियाँ',
      categoryLabel: 'श्रेणी',
      sessionLabel: 'सत्र (अक्टूबर 2026 से)',
      allSessions: 'सभी सत्र',
      dateRangeLabel: 'प्रकाशन तिथि अवधि',
      dateFromLabel: 'से',
      dateToLabel: 'तक',
      showingCount: 'प्रदर्शित परिणाम:',
      resultsSingular: 'प्रमाणित उत्तर',
      resultsPlural: 'प्रमाणित उत्तर',
      loadingLabel: 'प्रमाणित उत्तर लोड हो रहे हैं...',
      emptyTitle: 'आपकी खोज से मेल खाने वाला कोई प्रमाणित उत्तर नहीं मिला',
      emptyDescription:
        'कृपया अन्य शब्दों से खोजें, नीचे दिए गए विषयों को चुनें, या अपनी जिज्ञासा नए प्रश्न के रूप में भेजें।',
      emptySubmitCta: 'इसे नई जिज्ञासा के रूप में भेजें',
      errorTitle: 'उत्तर लोड करने में अस्थायी त्रुटि हुई',
      errorDescription:
        'संग्रह सूची पुनः प्राप्त करने के लिए कृपया नीचे दिए गए बटन पर क्लिक करें।',
      retryButton: 'पुनः प्रयास करें',
      previousPage: 'पिछला',
      nextPage: 'अगला',
      pageOf: 'पृष्ठ',
    },
    detail: {
      breadcrumbRoot: 'समाधान खोजें',
      publishedOn: 'प्रकाशन तिथि',
      sessionLabel: 'संबद्ध सत्र',
      watchClipLabel: 'प्रमाणित वीडियो अंश देखें:',
      playFromButton: 'यहाँ से चलाएँ',
      videoPlaceholderNote:
        '[प्लेसहोल्डर यूट्यूब आईडी] वास्तविक सत्र यूट्यूब आईडी जुड़ते ही वीडियो सटीक समय-चिह्न से सीधे चलेगा।',
      writtenAnswerHeading: 'प्रमाणित लिखित उत्तर',
      editorialNote:
        'संपादकीय सत्यापन: यह प्रविष्टि मूल सत्र रिकॉर्डिंग से मिलान के उपरांत प्रकाशित की गई है।',
      relatedHeading: 'संबंधित प्रश्न',
      notFoundHeading: 'यह समाधान उपलब्ध नहीं है',
      notFoundText:
        'आप जिस प्रश्नोत्तर प्रविष्टि को देखना चाहते हैं, वह अभी प्रकाशित नहीं है या उपलब्ध नहीं है।',
      backToSamadhan: 'सभी समाधानों पर लौटें',
    },
    sabhiSamadhan: {
      title: 'सभी समाधान',
      subtitle:
        'अब तक प्रकाशित सभी जिज्ञासा समाधान सत्रों एवं उनसे जुड़े संपूर्ण प्रश्नोत्तरों का सुव्यवस्थित संग्रह।',
      totalSessionsSingular: 'प्रकाशित सत्र',
      totalSessionsPlural: 'प्रकाशित सत्र',
      questionSingular: 'प्रश्न',
      questionPlural: 'प्रश्न',
      noQuestionsCount: '0 प्रश्न',
      openSessionCta: 'समाधान पढ़ें →',
      loadingSessions: 'प्रकाशित सत्र लोड हो रहे हैं...',
      emptyTitle: 'अभी कोई प्रकाशित सत्र उपलब्ध नहीं है',
      emptyDescription:
        'जैसे ही नए जिज्ञासा समाधान सत्र प्रकाशित होंगे, वे तिथि के क्रम में यहाँ प्रदर्शित होंगे।',
      errorTitle: 'सत्र सूची लोड करने में अस्थायी त्रुटि हुई',
      errorDescription:
        'प्रकाशित सत्रों की सूची प्राप्त नहीं हो सकी। कृपया पुनः प्रयास करें।',
      retryButton: 'पुनः प्रयास करें',
      previousPage: 'पिछला',
      nextPage: 'अगला',
      pageOf: 'पृष्ठ',
      detail: {
        breadcrumbRoot: 'सभी समाधान',
        backToList: 'सभी समाधान पर लौटें',
        sessionDateLabel: 'सत्र तिथि',
        questionsCountLabel: 'संबद्ध प्रश्नोत्तर',
        watchFullVideo: 'सत्र वीडियो यूट्यूब पर देखें',
        questionHeadingPrefix: 'प्रश्न',
        answerHeading: 'उत्तर',
        unansweredFallback:
          'इस प्रश्न का लिखित उत्तर अभी प्रकाशित नहीं हुआ है।',
        watchClipLink: 'वीडियो अंश देखें',
        loadingSession: 'सत्र एवं प्रश्नोत्तर लोड हो रहे हैं...',
        loadMoreQuestions: 'और प्रश्न लोड करें',
        loadingMoreQuestions: 'अतिरिक्त प्रश्न लोड हो रहे हैं...',
        allQuestionsLoadedPrefix: 'इस सत्र के सभी',
        allQuestionsLoadedSuffix: 'प्रश्नोत्तर प्रदर्शित हो चुके हैं।',
        emptyQuestionsTitle: 'इस सत्र के लिए अभी कोई प्रकाशित प्रश्नोत्तर नहीं है',
        emptyQuestionsDescription:
          'इस सत्र से जुड़े प्रश्न और उत्तर संपादकीय सत्यापन के पश्चात यहाँ प्रदर्शित किए जाएँगे।',
        notFoundTitle: 'यह जिज्ञासा समाधान सत्र उपलब्ध नहीं है',
        notFoundDescription:
          'अनुरोधित सत्र अभी प्रकाशित नहीं है या इस संग्रह में उपलब्ध नहीं है।',
        errorTitle: 'सत्र विवरण लोड करने में त्रुटि हुई',
        errorDescription:
          'इस सत्र के प्रश्नोत्तर प्राप्त करने में अस्थायी समस्या आई। कृपया पुनः प्रयास करें।',
      },
    },
    pages: {
      home: {
        title: 'जिज्ञासा समाधान — मुख्य पृष्ठ',
        description:
          'सार्वजनिक खोज, प्रमुख श्रेणियाँ, नवीनतम सत्र और सत्यापित समाधानों का प्रवेश द्वार।',
      },
      about: {
        title: 'जिज्ञासा समाधान — परिचय',
        description:
          'संग्रहालय का उद्देश्य, संपादकीय सत्यापन प्रक्रिया और पुण्यार्जक सम्मान अनुभाग।',
      },
      submit: {
        title: 'जिज्ञासा प्रेषित करें',
        description:
          'प्रश्नकर्ता द्वारा अपनी जिज्ञासा श्रेणी सहित दर्ज करने का प्रपत्र।',
      },
      submitSuccess: {
        title: 'जिज्ञासा प्राप्त हुई',
        description:
          'सफल प्रेषण की पुष्टि एवं संदर्भ संख्या प्रदर्शन पृष्ठ।',
      },
      samadhan: {
        title: 'समाधान खोजें',
        description:
          'श्रेणी, सत्र एवं कीवर्ड के आधार पर सत्यापित प्रश्नोत्तर खोज निर्देशिका।',
      },
      samadhanDetail: {
        title: 'समाधान विवरण',
        description:
          'सत्यापित द्विभाषी उत्तर, समय-चिह्नित वीडियो संदर्भ एवं संशोधन इतिहास।',
      },
      sabhiSamadhan: {
        title: 'सभी समाधान — सत्र संग्रह',
        description:
          'सभी प्रकाशित जिज्ञासा समाधान सत्रों की तिथि-क्रमानुसार सूची।',
      },
      sabhiSamadhanDetail: {
        title: 'सत्र समाधान विवरण',
        description:
          'चयनित जिज्ञासा समाधान सत्र के सभी प्रकाशित प्रश्न एवं उनके उत्तर।',
      },
      adminLogin: {
        title: 'संपादकीय प्रशासन लॉगिन',
        description:
          'अधिकृत संपादकों एवं व्यवस्थापकों के लिए सुरक्षित प्रवेश द्वार (केवल फ्रंटएंड प्लेसहोल्डर)।',
      },
      adminDashboard: {
        title: 'संपादकीय डैशबोर्ड',
        description:
          'जिज्ञासाओं, सत्रों और प्रकाशन कार्यप्रवाह का केंद्रीय अवलोकन।',
      },
      adminSubmissions: {
        title: 'प्राप्त जिज्ञासा प्रबंधन',
        description:
          'समीक्षा, श्रेणीकरण, छँटाई और मुद्रण हेतु प्राप्त जिज्ञासाओं की सूची।',
      },
      adminSubmissionDetail: {
        title: 'जिज्ञासा समीक्षा विवरण',
        description:
          'एकल जिज्ञासा का पूर्ण पाठ, स्थिति अद्यतन और प्रश्नोत्तर रूपांतरण।',
      },
      adminSubmissionsPrint: {
        title: 'जिज्ञासा मुद्रण पत्रक',
        description:
          'चयनित जिज्ञासाओं का स्वच्छ, मुद्रण-अनुकूल (Print-ready) प्रारूप।',
      },
      adminSessions: {
        title: 'सत्र निर्देशिका (अक्टूबर 2026 से)',
        description:
          'यूट्यूब सत्रों, तिथियों और संबद्ध प्रश्नोत्तरों का प्रबंधन।',
      },
      adminSessionNew: {
        title: 'नया सत्र निर्माण',
        description:
          'नए सत्र का शीर्षक, तिथि, स्थान एवं यूट्यूब लिंक पंजीकृत करें।',
      },
      adminSessionDetail: {
        title: 'सत्र विवरण एवं संबद्ध प्रश्नोत्तर',
        description:
          'सत्र मेटाडेटा का संपादन तथा उससे जुड़े समय-चिह्नित उत्तरों की सूची।',
      },
      adminQANew: {
        title: 'नया प्रश्नोत्तर संपादक',
        description:
          'सत्र के समय-चिह्न (Start/End Time) सहित द्विभाषी प्रश्न और सत्यापित उत्तर दर्ज करें।',
      },
      adminQABulk: {
        title: 'थोक प्रश्नोत्तर प्रविष्टि',
        description:
          'एक ही सत्र से अनेक प्रश्नोत्तरों को क्रमबद्ध रूप से जोड़ने का कार्यक्षेत्र।',
      },
      adminDrafts: {
        title: 'प्रारूप (ड्राफ्ट) समीक्षा',
        description:
          'अप्रकाशित प्रश्नोत्तरों की संपादकीय जांच और प्रकाशन स्वीकृति।',
      },
      adminSettings: {
        title: 'संग्रहालय सेटिंग्स',
        description:
          'श्रेणियाँ, पुण्यार्जक सूची और संस्थागत विन्यास का प्रबंधन।',
      },
    },
  },
  en: {
    brand: {
      name: 'Jigyasa Samadhan',
      secondaryName: 'जिज्ञासा समाधान',
      tagline: 'Bilingual Q&A Knowledge Repository',
      missionPlaceholder:
        '[Placeholder] Jigyasa Samadhan is a structured, verified bilingual Q&A knowledge archive preserving sessions from October 2026 onward.',
    },
    language: {
      label: 'Select language',
      hindi: 'हिंदी',
      english: 'EN',
      switchToHindi: 'Switch to Hindi',
      switchToEnglish: 'Switch to English',
    },
    nav: {
      home: 'Home',
      submitJigyasa: 'Submit Jigyasa',
      findSamadhan: 'Find Samadhan',
      sabhiSamadhan: 'Sabhi Samadhan',
      about: 'About',
      contact: 'Contact',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    footer: {
      missionHeading: 'Institutional Mission',
      description:
        'Jigyasa Samadhan is a structured bilingual knowledge repository of verified question-and-answer sessions conducted since October 2026.',
      tagline: 'From Questions to Answers',
      navigationHeading: 'Quick Links',
      links: {
        home: 'Home',
        submitJigyasa: 'Submit Jigyasa',
        searchSamadhan: 'Search Samadhan',
        allSamadhan: 'All Samadhan',
        aboutUs: 'About Us',
      },
      contactHeading: 'Contact Information',
      contactUnavailable: 'Official contact information will be available soon.',
      connectHeading: 'Connect',
      instagramLabel: 'Instagram',
      instagramAriaLabel: 'Connect on Instagram (opens in a new tab)',
      copyrightName: 'Jigyasa Samadhan',
      allRightsReserved: 'All Rights Reserved.',
      adminLogin: 'Admin Login',
    },
    admin: {
      cmsSubtitle: 'Editorial Content Management',
      badge: 'Admin',
      returnToSite: 'Return to Public Site',
      nav: {
        dashboard: 'Dashboard',
        submissions: 'Submissions',
        sessions: 'Sessions',
        qaManagement: 'Q&A Management',
        qaNew: 'New Q&A Entry',
        qaBulk: 'Bulk Q&A Entry',
        drafts: 'Drafts',
        settings: 'Settings',
        logout: 'Logout',
      },
      titles: {
        login: 'Admin Login',
        dashboard: 'Dashboard',
        submissions: 'Submissions',
        submissionDetail: 'Submission Detail',
        submissionsPrint: 'Print Submissions',
        sessions: 'Sessions',
        sessionNew: 'New Session',
        sessionDetail: 'Session Detail',
        qaNew: 'New Q&A Entry',
        qaBulk: 'Bulk Q&A Entry',
        drafts: 'Drafts',
        settings: 'Settings',
      },
      statuses: {
        all: 'All',
        pending: 'Pending',
        reviewed: 'Reviewed',
        shortlisted: 'Shortlisted',
        answered: 'Answered',
        archived: 'Archived',
        published: 'Published',
        draft: 'Draft',
      },
      login: {
        heading: 'Admin Portal',
        subtitle: 'Sign in to access the editorial workspace.',
        usernameLabel: 'Email Address',
        usernamePlaceholder: 'admin@jigyasasamadhan.org',
        passwordLabel: 'Password',
        passwordPlaceholder: 'Enter your password',
        showPassword: 'Show password',
        hidePassword: 'Hide password',
        signInButton: 'Sign In',
        demoNote: '',
        backToPublic: '← Back to Public Website',
        errors: {
          usernameRequired: 'Please enter your email address.',
          passwordRequired: 'Please enter your password.',
        },
      },
      dashboard: {
        kpiTotalSubmissions: 'Total Submissions',
        kpiTotalSubmissionsSub: 'All recorded visitor questions',
        kpiPendingSubmissions: 'Pending Submissions',
        kpiPendingSubmissionsSub: 'Awaiting editorial review',
        kpiPublishedAnswers: 'Published Answers',
        kpiPublishedAnswersSub: 'Live & verified on public archive',
        kpiDraftAnswers: 'Draft Answers',
        kpiDraftAnswersSub: 'In progress before publication',
        quickActionsHeading: 'Quick Actions',
        newSessionCta: '+ New Session',
        reviewSubmissionsCta: 'Review Submissions',
        recentActivityHeading: 'Recent Activity',
        recentActivitySubtitle: 'Latest incoming submissions and editorial entries',
        colId: 'ID',
        colQuestion: 'Question / Subject',
        colCategory: 'Category',
        colStatus: 'Status',
        colDate: 'Date',
        colAction: 'Action',
        viewAction: 'View →',
      },
      submissions: {
        searchPlaceholder: 'Search by submitter name, city, or question text...',
        allCategories: 'All Categories',
        selectedCountLabel: 'Selected',
        bulkPrintActionLabel: 'Bulk Print Selected',
        clearSelection: 'Clear selection',
        bulkPrintButton: 'Bulk Print Selected',
        printSelectedMobile: 'Print Selected',
        selectAllAria: 'Select all submissions',
        selectRowAria: 'Select submission',
        colSubmitter: 'Submitter Name & Address',
        colQuestionPreview: 'Question Preview',
        colCategory: 'Category',
        colDate: 'Date',
        colStatus: 'Status',
        colActions: 'Actions',
        viewLabel: 'View',
        printLabel: 'Print',
        emptyTitle: 'No submissions matched your filters',
        emptyDescription: 'Try adjusting your search query or clearing the active filters.',
        resetFilters: 'Reset Filters',
      },
      submissionDetail: {
        backToList: '← Submissions',
        submittedOn: 'Submitted',
        submitterName: 'Submitter Name',
        addressCity: 'Address / City',
        category: 'Category',
        phone: 'Phone / WhatsApp',
        email: 'Email Address',
        notProvided: 'Not provided',
        fullQuestionHeading: 'Full Question Text',
        internalNoteLabel: 'Internal Editorial Note (Optional)',
        internalNotePlaceholder: 'Add a private note for editorial review reference...',
        saveNoteButton: 'Save Note',
        noteSavedMessage: 'Note saved',
        printButton: 'Print Submission',
        convertToDraftButton: 'Convert to Draft Q&A',
        markReviewedButton: 'Mark as Reviewed',
        markedReviewedBanner: 'Submission status updated to Reviewed.',
        alreadyReviewedButton: 'Marked as Reviewed',
        notFoundTitle: 'Submission Not Found',
        notFoundDescription: 'The requested submission record could not be located.',
      },
      print: {
        backToSubmissions: '← Back to Submissions',
        selectedIndicator: 'selected for print',
        printButton: 'Print All / Save PDF',
        sheetSubtitle: 'Editorial Session Print Sheet (A4)',
        batchIdLabel: 'Batch ID',
        printDateLabel: 'Print Date',
        totalCountLabel: 'Total Items',
        submitterLabel: 'Submitter & City',
        referenceLabel: 'Reference ID',
        categoryLabel: 'Category',
        questionLabel: 'Question',
        notesBoxLabel: 'Notes / समाधान संकेत:',
        emptyNotice: 'No submissions are currently selected for printing.',
      },
    },
    common: {
      placeholderNotice:
        'Structural placeholder view — full interactive implementation for this route will be built in the next phase.',
      routeLabel: 'Active Route',
      verifiedBadge: 'Verified',
      draftBadge: 'Draft',
      publishedBadge: 'Published',
      backToHome: 'Return to Home',
      notFoundTitle: 'Page Not Found',
      notFoundDescription:
        'The requested page could not be located in this repository.',
      quickLinks: 'Related Views',
      readAnswer: 'Read Answer →',
      portraitPlaceholderTitle: 'Official Portrait Placeholder',
      portraitPlaceholderSubtitle: 'Verified Archive • October 2026 Onward',
    },
    home: {
      eyebrow: 'Verified Q&A Knowledge Repository',
      heroTitle: 'A Calm, Verified Archive of Questions & Answers',
      heroSubtitle:
        'Explore editorially verified Hindi and English answers from sessions recorded from October 2026 onward, paired with exact video timestamps.',
      primaryCta: 'Submit Jigyasa',
      secondaryCta: 'Find Samadhan',
      searchHeading: 'Search Verified Samadhan',
      searchPlaceholder: 'Search by topic, question, or keyword...',
      searchButton: 'Search',
      suggestedTopicsLabel: 'Suggested topics:',
      howItWorksHeading: 'How It Works',
      howItWorksSubtitle: 'Three clear editorial steps from inquiry to verified answer',
      howItWorksSteps: [
        {
          number: '01',
          title: 'Submit Your Jigyasa',
          description:
            'Send your question directly with no account or login required, and receive a reference code for your submission.',
        },
        {
          number: '02',
          title: 'Session & Editorial Verification',
          description:
            'Recorded responses are carefully transcribed, reviewed in Hindi and English, and matched with exact video timestamps.',
        },
        {
          number: '03',
          title: 'Read & Watch Verified Clips',
          description:
            'Read the clean written answer and jump directly to the corresponding timestamp in the official session video.',
        },
      ],
      recentHeading: 'Recently Published Answers',
      recentSubtitle: 'Editorially verified bilingual entries with session timestamps',
      viewAllSamadhan: 'View All Samadhan →',
      punyarjakHeading: 'Punyarjak — Website Patrons',
      punyarjakSubtitle:
        'Grateful acknowledgement of the patrons supporting this digital knowledge repository',
    },
    about: {
      eyebrow: 'Institutional Mission',
      title: 'About Jigyasa Samadhan',
      introParagraph1:
        'Jigyasa Samadhan is a dedicated, non-commercial bilingual knowledge repository created to preserve the verified Q&A sessions of Pujya Muni Shri 108 Sudhasagar Ji Maharaj from October 2026 onward in a calm, searchable, and permanent archive.',
      introParagraph2:
        '[Institutional Placeholder Paragraph] Every published entry is documented strictly from official recorded sessions and verified by an editorial review team so readers always have trustworthy written text linked to the exact video clip.',
      archiveSinceLabel: 'Archive Coverage',
      archiveSinceValue: 'October 2026 Onward',
      verificationHeading: 'How Answers Are Verified',
      verificationSubtitle: 'Our three-step institutional review process for accuracy and clarity',
      verificationSteps: [
        {
          number: '01',
          title: 'Session Logging & Timestamping',
          description:
            'Each official YouTube session recording is indexed with precise start and end timestamps for every question.',
        },
        {
          number: '02',
          title: 'Bilingual Drafting & Cross-Check',
          description:
            'Editors prepare structured Hindi and English drafts cross-checked word-for-word against the recorded session.',
        },
        {
          number: '03',
          title: 'Final Sign-Off & Verified Release',
          description:
            'Approved entries are published with the Verified badge, revision log, and direct timestamped playback.',
        },
      ],
      ctaHeading: 'Have a Question or Seeking an Answer?',
      ctaDescription:
        'Browse previously verified answers in our repository or submit a new Jigyasa for editorial review.',
    },
    submit: {
      title: 'Submit Jigyasa',
      subtitle:
        'Share your question clearly below. Submitted entries are reviewed and organized by the editorial team.',
      noLoginNotice: 'No account or login required.',
      fields: {
        fullName: 'Full Name',
        fullNamePlaceholder: 'e.g., Ramesh Kumar Jain',
        address: 'Address / City',
        addressPlaceholder: 'e.g., Jaipur, Rajasthan',
        category: 'Question Category',
        categoryPlaceholder: 'Select a category',
        question: 'Question Description',
        questionPlaceholder: 'Write your question clearly and concisely...',
        phone: 'Phone / WhatsApp Number',
        phonePlaceholder: 'e.g., +91 98765 43210',
        email: 'Email Address',
        emailPlaceholder: 'e.g., name@example.org',
      },
      optionalTag: 'Optional',
      requiredTag: 'Required',
      charCountSuffix: 'characters',
      submitButton: 'Submit Jigyasa',
      submittingButton: 'Submitting...',
      errors: {
        fullNameRequired: 'Please enter your full name.',
        fullNameShort: 'Name must be at least 2 characters.',
        addressRequired: 'Please enter your address or city.',
        categoryRequired: 'Please select a question category.',
        questionRequired: 'Please enter your question description.',
        questionShort: 'Please provide at least 15 characters so your question is clear.',
        questionMax: 'Question description cannot exceed 1000 characters.',
        phoneInvalid: 'Please enter a valid phone number (10 to 15 digits).',
        emailInvalid: 'Please enter a valid email address.',
      },
    },
    submitSuccess: {
      heading: 'Your Jigyasa Has Been Received',
      subtitle:
        'Thank you. Your question has been recorded for editorial review.',
      referenceLabel: 'Reference ID',
      whatNextHeading: 'What Happens Next',
      whatNextPoints: [
        'Our editorial team reviews incoming submissions and organizes them by category.',
        'When addressed in an upcoming session, the response is verified with exact video timestamps.',
        'Published answers become searchable in the Find Samadhan archive in Hindi and English.',
      ],
      primaryCta: 'Find Samadhan',
      secondaryCta: 'Submit Another Question',
    },
    samadhan: {
      title: 'Find Samadhan',
      subtitle:
        'Search verified bilingual answers filtered by category, session, or publication date.',
      searchPlaceholder: 'Search verified questions or keywords...',
      searchButton: 'Search',
      filtersTitle: 'Filters',
      openFiltersButton: 'Filters',
      closeFiltersLabel: 'Close filters',
      applyFiltersButton: 'Show Results',
      clearFilters: 'Clear Filters',
      allCategories: 'All Categories',
      categoryLabel: 'Category',
      sessionLabel: 'Session (Oct 2026 Onward)',
      allSessions: 'All Sessions',
      dateRangeLabel: 'Publication Date Range',
      dateFromLabel: 'From',
      dateToLabel: 'To',
      showingCount: 'Showing',
      resultsSingular: 'verified answer',
      resultsPlural: 'verified answers',
      loadingLabel: 'Loading verified answers...',
      emptyTitle: 'No verified answers matched your search',
      emptyDescription:
        'Try adjusting your keywords or filters, explore a suggested topic below, or submit your question directly.',
      emptySubmitCta: 'Submit This as a New Jigyasa',
      errorTitle: 'Unable to load verified answers right now',
      errorDescription:
        'A temporary issue occurred while retrieving results. Please try again.',
      retryButton: 'Retry',
      previousPage: 'Previous',
      nextPage: 'Next',
      pageOf: 'Page',
    },
    detail: {
      breadcrumbRoot: 'Find Samadhan',
      publishedOn: 'Published',
      sessionLabel: 'Session',
      watchClipLabel: 'Watch Verified Clip:',
      playFromButton: 'Play from',
      videoPlaceholderNote:
        '[Placeholder YouTube ID] Once official October 2026+ session video IDs are connected, playback will begin directly at the verified timestamp.',
      writtenAnswerHeading: 'Verified Written Answer',
      editorialNote:
        'Editorial Verification: Checked against the official recorded session prior to publication.',
      relatedHeading: 'Related Questions',
      notFoundHeading: 'Answer Not Found',
      notFoundText:
        'The requested verified answer could not be found or has not been published yet.',
      backToSamadhan: 'Back to Find Samadhan',
    },
    sabhiSamadhan: {
      title: 'Sabhi Samadhan',
      subtitle:
        'Browse all published Jigyasa Samadhan sessions and read every verified question and answer from each session.',
      totalSessionsSingular: 'published session',
      totalSessionsPlural: 'published sessions',
      questionSingular: 'Question',
      questionPlural: 'Questions',
      noQuestionsCount: '0 Questions',
      openSessionCta: 'View Samadhan →',
      loadingSessions: 'Loading published sessions...',
      emptyTitle: 'No published sessions available yet',
      emptyDescription:
        'Once Jigyasa Samadhan sessions are published, they will appear here sorted newest first.',
      errorTitle: 'Unable to load published sessions right now',
      errorDescription:
        'A temporary error occurred while fetching sessions. Please try again.',
      retryButton: 'Retry',
      previousPage: 'Previous',
      nextPage: 'Next',
      pageOf: 'Page',
      detail: {
        breadcrumbRoot: 'Sabhi Samadhan',
        backToList: 'Back to Sabhi Samadhan',
        sessionDateLabel: 'Session Date',
        questionsCountLabel: 'Questions & Answers',
        watchFullVideo: 'Watch Session on YouTube',
        questionHeadingPrefix: 'Question',
        answerHeading: 'Answer',
        unansweredFallback:
          'The written answer for this question is not yet available.',
        watchClipLink: 'Watch Clip',
        loadingSession: 'Loading session and questions...',
        loadMoreQuestions: 'Load More Questions',
        loadingMoreQuestions: 'Loading more questions...',
        allQuestionsLoadedPrefix: 'All',
        allQuestionsLoadedSuffix: 'questions & answers for this session loaded.',
        emptyQuestionsTitle: 'No published questions for this session yet',
        emptyQuestionsDescription:
          'Questions and answers associated with this session will appear here once editorially verified and published.',
        notFoundTitle: 'Session Not Found',
        notFoundDescription:
          'The requested Jigyasa Samadhan session could not be found or has not been published yet.',
        errorTitle: 'Unable to load session details',
        errorDescription:
          'A temporary issue occurred while fetching questions for this session. Please try again.',
      },
    },
    pages: {
      home: {
        title: 'Jigyasa Samadhan — Home',
        description:
          'Public gateway to verified bilingual answers, categories, and recorded sessions.',
      },
      about: {
        title: 'About Jigyasa Samadhan',
        description:
          'Institutional overview, editorial verification standards, and Punyarjak acknowledgements.',
      },
      submit: {
        title: 'Submit a Jigyasa',
        description:
          'Structured form for visitors to submit categorized questions for editorial review.',
      },
      submitSuccess: {
        title: 'Jigyasa Submitted',
        description:
          'Confirmation view displaying submission acknowledgment and reference code.',
      },
      samadhan: {
        title: 'Find Samadhan',
        description:
          'Searchable directory of verified bilingual answers filtered by category and session.',
      },
      samadhanDetail: {
        title: 'Samadhan Detail',
        description:
          'Verified bilingual answer with timestamped YouTube session reference and revision log.',
      },
      sabhiSamadhan: {
        title: 'Sabhi Samadhan — All Sessions',
        description:
          'Chronological archive of all published Jigyasa Samadhan video sessions.',
      },
      sabhiSamadhanDetail: {
        title: 'Session Samadhan Details',
        description:
          'Complete list of published questions and answers for the selected Jigyasa Samadhan session.',
      },
      adminLogin: {
        title: 'Editorial Admin Login',
        description:
          'Authorized portal entry for editors and administrators (frontend placeholder only).',
      },
      adminDashboard: {
        title: 'Editorial Dashboard',
        description:
          'Central overview of incoming submissions, scheduled sessions, and publishing workflow.',
      },
      adminSubmissions: {
        title: 'Submission Management',
        description:
          'Queue for reviewing, categorizing, shortlisting, and printing visitor questions.',
      },
      adminSubmissionDetail: {
        title: 'Submission Review Detail',
        description:
          'Full submission view with status controls and workflow actions.',
      },
      adminSubmissionsPrint: {
        title: 'Printable Submissions Sheet',
        description:
          'Clean, print-formatted view of selected submissions for session preparation.',
      },
      adminSessions: {
        title: 'Sessions Archive (Oct 2026 Onward)',
        description:
          'Directory of recorded and scheduled sessions linked to YouTube broadcasts.',
      },
      adminSessionNew: {
        title: 'Create New Session',
        description:
          'Register a new session with bilingual metadata, date, location, and YouTube URL.',
      },
      adminSessionDetail: {
        title: 'Session Detail & Linked Q&As',
        description:
          'Inspect session metadata and manage timestamped Q&A segments for this session.',
      },
      adminQANew: {
        title: 'New Q&A Editor',
        description:
          'Author bilingual questions and verified answers linked to session start/end timestamps.',
      },
      adminQABulk: {
        title: 'Bulk Q&A Entry',
        description:
          'Structured workspace for entering multiple timestamped Q&As for a single session.',
      },
      adminDrafts: {
        title: 'Drafts Queue',
        description:
          'Review unpublished bilingual Q&A drafts prior to verification and publication.',
      },
      adminSettings: {
        title: 'Repository Settings',
        description:
          'Manage bilingual categories, Punyarjak entries, and institutional configuration.',
      },
    },
  },
};
