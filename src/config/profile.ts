/**
 * Central Portfolio Configuration & Resume Data
 * ---------------------------------------------------------------------------
 * Easily update external URLs (LinkedIn, GitHub, repository links, and
 * certificate verification links) in one place without editing components.
 */

export interface CertificateAsset {
  url: string;
  type: 'image' | 'pdf';
  credentialId?: string;
  verifyExternalUrl?: string;
}

export interface ProfileLinks {
  email: string;
  phone: string;
  phoneHref: string;
  whatsappUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  resumePdfPath: string;
  resumeDownloadFilename: string;
  ibmCertificateVerifyUrl: string;
}

export const PROFILE_CONFIG: ProfileLinks = {
  email: 'shirkesid125@gmail.com',
  phone: '+91 9881558477',
  phoneHref: 'tel:+919881558477',
  whatsappUrl: 'https://wa.me/919881558477',
  linkedinUrl: 'https://www.linkedin.com/in/siddhi-shirke-90664a35a/',
  githubUrl: 'https://github.com/SidShirke30',
  resumePdfPath: '/assets/aistudio/NewResume__1__5a8ac64c.pdf',
  resumeDownloadFilename: 'Siddhi_Shirke_Resume.pdf',
  ibmCertificateVerifyUrl:
    'https://www.credly.com/badges/2e41ee02-8bbe-4676-b529-612adde5a00c',
};

export const ROTATING_DOMAINS: string[] = [
  'Data Science & Predictive Analytics',
  'Machine Learning & PyTorch',
  'NLP & Explainable AI (SHAP / LIME)',
  'Flask, FastAPI & MLOps Pipelines',
  'Full-Stack AI Applications',
];

export type SkillCategoryKey =
  | 'all'
  | 'programming'
  | 'data-ml'
  | 'dl-nlp'
  | 'frameworks-mlops';

export interface SkillItem {
  name: string;
  category: Exclude<SkillCategoryKey, 'all'>;
  categoryLabel: string;
  context: string;
  /** Focus depth tier (1-4) representing architectural emphasis without inventing fake percentages */
  focusLevel: number;
}

export const SKILLS_DATA: SkillItem[] = [
  {
    name: 'Python',
    category: 'programming',
    categoryLabel: 'Programming',
    context: 'Primary language for Data Science, PyTorch/Scikit-learn modeling, and AI tooling',
    focusLevel: 4,
  },
  {
    name: 'SQL',
    category: 'programming',
    categoryLabel: 'Programming',
    context: 'Relational querying, TiDB integration, and structured data analysis',
    focusLevel: 4,
  },
  {
    name: 'PHP',
    category: 'programming',
    categoryLabel: 'Programming',
    context: 'Server-side backend logic powering SmartPark with TiDB database workflows',
    focusLevel: 3,
  },
  {
    name: 'JavaScript',
    category: 'programming',
    categoryLabel: 'Programming',
    context: 'Interactive web interfaces, map routing UI, and Infosys Springboard certified',
    focusLevel: 3,
  },
  {
    name: 'HTML5 & CSS3',
    category: 'programming',
    categoryLabel: 'Programming',
    context: 'Responsive frontend architecture certified via Infosys Springboard',
    focusLevel: 3,
  },
  {
    name: 'Pandas & NumPy',
    category: 'data-ml',
    categoryLabel: 'Data Science',
    context: 'Vectorized numerical computing, tabular data wrangling, and dataset preparation',
    focusLevel: 4,
  },
  {
    name: 'EDA & Feature Engineering',
    category: 'data-ml',
    categoryLabel: 'Data Science',
    context: 'Exploratory analysis, data preprocessing, dimensionality reduction (PCA), and transforms',
    focusLevel: 4,
  },
  {
    name: 'Data Visualization',
    category: 'data-ml',
    categoryLabel: 'Data Science',
    context: 'Diagnostic charts, confusion matrices, learning curves, and analytical reporting',
    focusLevel: 4,
  },
  {
    name: 'Supervised & Unsupervised ML',
    category: 'data-ml',
    categoryLabel: 'Machine Learning',
    context: 'Regression, Classification, Clustering, Decision Trees, Random Forest & Ensemble Learning',
    focusLevel: 4,
  },
  {
    name: 'Model Evaluation & Tuning',
    category: 'data-ml',
    categoryLabel: 'Machine Learning',
    context: 'Cross-validation, GridSearchCV, RandomizedSearchCV, Optuna, F1, Precision/Recall & ROC',
    focusLevel: 4,
  },
  {
    name: 'PyTorch & Deep Learning',
    category: 'dl-nlp',
    categoryLabel: 'Deep Learning',
    context: 'Neural architectures spanning MLP, CNN, RNN, LSTM, GRU, and GAN models',
    focusLevel: 4,
  },
  {
    name: 'NLP & Text Classification',
    category: 'dl-nlp',
    categoryLabel: 'NLP & Text AI',
    context: 'Text preprocessing, unigram/bigram TF-IDF vectorization, and Spam/Ham classification',
    focusLevel: 4,
  },
  {
    name: 'Explainable AI (SHAP & LIME)',
    category: 'dl-nlp',
    categoryLabel: 'Explainable AI',
    context: 'Feature attribution and model interpretability for transparent ML predictions',
    focusLevel: 3,
  },
  {
    name: 'Scikit-learn',
    category: 'frameworks-mlops',
    categoryLabel: 'Frameworks & Tools',
    context: 'Production pipelines, Multinomial Naive Bayes, Logistic Regression & ensemble estimators',
    focusLevel: 4,
  },
  {
    name: 'Flask & FastAPI',
    category: 'frameworks-mlops',
    categoryLabel: 'Frameworks & APIs',
    context: 'Prediction REST endpoints and model evaluation dashboards deployed on Render',
    focusLevel: 4,
  },
  {
    name: 'Docker & Jenkins CI/CD',
    category: 'frameworks-mlops',
    categoryLabel: 'MLOps & DevOps',
    context: 'Containerized ML services and automated continuous integration workflows',
    focusLevel: 3,
  },
  {
    name: 'MLOps & Drift Detection',
    category: 'frameworks-mlops',
    categoryLabel: 'MLOps',
    context: 'Model monitoring, data/concept drift detection, automated retraining & A/B testing',
    focusLevel: 3,
  },
  {
    name: 'TiDB & Render Deployment',
    category: 'frameworks-mlops',
    categoryLabel: 'Database & Cloud',
    context: 'Distributed SQL persistence with TiDB and live web/ML hosting on Render',
    focusLevel: 3,
  },
  {
    name: 'OpenAI APIs & VS Code',
    category: 'frameworks-mlops',
    categoryLabel: 'AI Tooling',
    context: 'CodeGuard extension engineering (Ctrl + G), project-wide code analysis & Git/GitHub',
    focusLevel: 4,
  },
];

export type ProjectCategory =
  | 'all'
  | 'flagship'
  | 'nlp-ml'
  | 'fullstack-ai';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryDisplay: string;
  isFlagship?: boolean;
  description: string;
  features: string[];
  tags: string[];
  repoUrl?: string;
  liveDemoUrl?: string;
  certificateAsset?: CertificateAsset;
  certificateDate?: string;
  certificateIssuer?: string;
  visualType: 'codeguard' | 'spam-nlp' | 'smartpark';
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'codeguard',
    title: 'CodeGuard – AI-Powered VS Code Extension',
    subtitle: 'Flagship Intelligent Developer Tool',
    category: 'flagship',
    categoryDisplay: 'Artificial Intelligence · Developer Tooling',
    isFlagship: true,
    description:
      'Developed a VS Code extension integrated with OpenAI APIs to assist developers with real-time code analysis, debugging, and AI-generated explanations.',
    features: [
      'Keyboard-shortcut-based interaction (Ctrl + G) for instant AI-generated explanations and suggested fixes.',
      'Project-wide code scanning functionality supporting multi-file repositories (100+ files).',
      'Designed to detect potential bugs, security vulnerabilities, and code quality issues.',
      'Seamless workflow integration inside Visual Studio Code without context switching.',
    ],
    tags: ['Python', 'OpenAI APIs', 'VS Code', 'Static Analysis'],
    repoUrl: 'https://github.com/SidShirke30',
    visualType: 'codeguard',
  },
  {
    id: 'mailguard',
    title: 'MailGuard – Spam/Ham Classification Using Machine Learning',
    subtitle: 'Deployed Flask NLP & Model Evaluation App',
    category: 'nlp-ml',
    categoryDisplay: 'NLP · Machine Learning · Flask · Render',
    isFlagship: true,
    description:
      'Developed and deployed a Flask-based web application on Render to classify messages as Spam or Ham using Natural Language Processing and comparative ML modeling.',
    features: [
      'Implemented TF-IDF vectorization with unigram and bigram features alongside Multinomial Naive Bayes.',
      'Compared Multinomial Naive Bayes and Logistic Regression using stratified train-test evaluation.',
      'Evaluated models with Accuracy, Precision, Recall, F1-score, Classification Report, and Confusion Matrix.',
      'Built dedicated prediction and dashboard endpoints for live message classification and model metrics.',
    ],
    tags: ['Flask', 'Scikit-learn', 'TF-IDF', 'NLP', 'Render'],
    liveDemoUrl: 'https://mailguard-spam-classification.onrender.com/',
    repoUrl: 'https://github.com/SidShirke30/MailGuard-Spam-Classification',
    visualType: 'spam-nlp',
  },
  {
    id: 'smartpark',
    title: 'SmartPark – Smart Parking Management System',
    subtitle: 'Full-Stack Web, TiDB & AI Assistant Platform',
    category: 'fullstack-ai',
    categoryDisplay: 'Full-Stack Engineering · TiDB · AI Assistant',
    isFlagship: true,
    description:
      'Developed and deployed a full-stack smart parking management application using PHP, HTML, CSS, JavaScript, and TiDB with map navigation and an integrated AI assistant.',
    features: [
      'Implemented parking search, live location tracking, map-based navigation, and route-related workflows.',
      'Integrated an AI assistant to handle parking-related queries and user guidance.',
      'Built parking reservation, booking duration selection, payment processing, and reservation management.',
      'Designed separate customer and administrative interfaces for locations, users, reservations, and payments.',
    ],
    tags: ['PHP', 'TiDB', 'JavaScript', 'AI Assistant', 'Render'],
    liveDemoUrl: 'https://smartpark-y00y.onrender.com/index.php',
    repoUrl: 'https://github.com/SidShirke30',
    visualType: 'smartpark',
  },
];

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  exactDates: string;
  bullets: string[];
  domain: string;
  certificateTitle?: string;
  certificateAsset?: CertificateAsset;
}

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    id: 'codemore',
    role: 'Artificial Intelligence Intern',
    company: 'CodeMore Technologies',
    period: 'May 2026 – Aug 2026',
    exactDates: 'May 2026 – August 2026 · Remote',
    domain: 'ML, Deep Learning & MLOps Workflows',
    bullets: [
      'Developed machine learning and deep learning solutions using Python, Scikit-learn, and PyTorch covering regression, classification, clustering, CNNs, RNNs, LSTMs, GRUs, and GANs.',
      'Applied feature engineering, ensemble learning, cross-validation, and hyperparameter optimization using GridSearchCV, RandomizedSearchCV, and Optuna.',
      'Implemented and evaluated ML models using classification metrics, learning curves, and model validation techniques.',
      'Worked with Flask and FastAPI for prediction APIs and explored Docker, Jenkins CI/CD, model monitoring, drift detection, explainable AI, and automated retraining workflows.',
    ],
    certificateTitle: 'Artificial Intelligence & Machine Learning Internship Certificate',
    certificateAsset: {
      url: '/assets/aistudio/Artificial_Intelligence___Machine_Learning_Internship_Certificate_Siddhi_Santosh_Shirke__CM-AWJSWUC2D1PX_4846ed79.pdf',
      type: 'pdf',
      credentialId: 'CM-AWJSWUC2D1PX',
    },
  },
  {
    id: 'acmegrade',
    role: 'Artificial Intelligence Intern',
    company: 'Acmegrade',
    period: 'Aug 2024 – Oct 2024',
    exactDates: '13 August – 13 October 2024',
    domain: 'Applied AI & NLP Classification',
    bullets: [
      'Completed practical Artificial Intelligence training and developed a Spam/Ham message classification application.',
      'Applied text preprocessing and TF-IDF vectorization to transform messages into machine learning features.',
      'Trained and compared Multinomial Naive Bayes and Logistic Regression models using Scikit-learn.',
      'Evaluated model performance using Accuracy, Precision, Recall, F1-score, and Confusion Matrix.',
    ],
    certificateTitle: 'Artificial Intelligence Internship Certification',
    certificateAsset: {
      url: '/assets/aistudio/Siddhi_Santosh_Shirke_Internship_Completion_34b8b704.jpg',
      type: 'image',
      credentialId: 'AGI24080056',
    },
  },
];

export type CertificationCategory =
  | 'all'
  | 'ai-python'
  | 'internships'
  | 'web';

export interface CertificationItem {
  id: string;
  title: string;
  provider: string;
  date: string;
  detail: string;
  category: Exclude<CertificationCategory, 'all'>;
  certificateAsset?: CertificateAsset;
}

export const CERTIFICATIONS_DATA: CertificationItem[] = [
  {
    id: 'codemore-internship',
    title: 'Artificial Intelligence & Machine Learning Internship',
    provider: 'CodeMore Technologies',
    date: 'May – Aug 2026',
    detail: 'Certificate ID: CM-AWJSWUC2D1PX',
    category: 'internships',
    certificateAsset: {
      url: '/assets/aistudio/Artificial_Intelligence___Machine_Learning_Internship_Certificate_Siddhi_Santosh_Shirke__CM-AWJSWUC2D1PX_4846ed79.pdf',
      type: 'pdf',
      credentialId: 'CM-AWJSWUC2D1PX',
    },
  },
  {
    id: 'ibm-ai',
    title: 'Getting Started with Artificial Intelligence',
    provider: 'IBM SkillsBuild',
    date: 'April 24, 2026',
    detail: 'Verified Credly Digital Badge',
    category: 'ai-python',
    certificateAsset: {
      url: '/assets/aistudio/Getting_Started_with_Artificial_Intelligence_d050d584.pdf',
      type: 'pdf',
      verifyExternalUrl:
        'https://www.credly.com/badges/2e41ee02-8bbe-4676-b529-612adde5a00c',
    },
  },
  {
    id: 'python-bootcamp',
    title: 'The Complete Python Bootcamp From Zero to Hero in Python',
    provider: 'Udemy – Jose Portilla, Pierian Training',
    date: 'Jan 28, 2025',
    detail: '22 total hours · Ref: 0004',
    category: 'ai-python',
    certificateAsset: {
      url: '/assets/aistudio/Pyton_cfd7ba8a.pdf',
      type: 'pdf',
      credentialId: 'UC-7a68f2e8-143f-427c-a6b3-c4a35a99a6bd',
      verifyExternalUrl: 'https://ude.my/UC-7a68f2e8-143f-427c-a6b3-c4a35a99a6bd',
    },
  },
  {
    id: 'acmegrade-internship',
    title: 'Artificial Intelligence Internship Certification',
    provider: 'Acmegrade',
    date: '13 Aug – 13 Oct 2024',
    detail: 'Certificate ID: AGI24080056',
    category: 'internships',
    certificateAsset: {
      url: '/assets/aistudio/Siddhi_Santosh_Shirke_Internship_Completion_34b8b704.jpg',
      type: 'image',
      credentialId: 'AGI24080056',
    },
  },
  {
    id: 'acmegrade-training',
    title: 'Artificial Intelligence Training Completion',
    provider: 'Acmegrade · Mood Indigo IIT Bombay',
    date: '13 Aug – 13 Sep 2024',
    detail: 'Certificate ID: AGC2024080309',
    category: 'internships',
    certificateAsset: {
      url: '/assets/aistudio/AGC2024080309_Training_Completion_3e68517d.jpg',
      type: 'image',
      credentialId: 'AGC2024080309',
    },
  },
  {
    id: 'infosys-html',
    title: 'HTML5 - The Language',
    provider: 'Infosys Springboard',
    date: 'October 22, 2026',
    detail: 'Course Completion Certificate',
    category: 'web',
    certificateAsset: {
      url: '/assets/aistudio/HTML_Infosys_8c896ea7.pdf',
      type: 'pdf',
      verifyExternalUrl: 'https://verify.onwingspan.com',
    },
  },
  {
    id: 'infosys-css',
    title: 'CSS3',
    provider: 'Infosys Springboard',
    date: 'October 22, 2026',
    detail: 'Course Completion Certificate',
    category: 'web',
    certificateAsset: {
      url: '/assets/aistudio/CSS_Infisys_79305217.pdf',
      type: 'pdf',
      verifyExternalUrl: 'https://verify.onwingspan.com',
    },
  },
  {
    id: 'infosys-js',
    title: 'JavaScript',
    provider: 'Infosys Springboard',
    date: 'October 23, 2026',
    detail: 'Course Completion Certificate',
    category: 'web',
    certificateAsset: {
      url: '/assets/aistudio/JS_Infosys_bc9a0c26.pdf',
      type: 'pdf',
      verifyExternalUrl: 'https://verify.onwingspan.com',
    },
  },
  {
    id: 'prompting',
    title: 'Mastering the Art of Prompting',
    provider: 'Professional Learning Activity',
    date: 'April 2026',
    detail: 'Completed learning activity',
    category: 'ai-python',
  },
  {
    id: 'llm-basics',
    title: 'Large Language Model Basics',
    provider: 'Professional Learning Activity',
    date: 'April 2026',
    detail: 'Completed learning activity',
    category: 'ai-python',
  },
  {
    id: 'intro-ai',
    title: 'Introduction to Artificial Intelligence',
    provider: 'Professional Learning Activity',
    date: 'April 2026',
    detail: 'Completed learning activity',
    category: 'ai-python',
  },
];
