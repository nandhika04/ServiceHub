import React from 'react';

// Simple, lightweight SVG icons. They inherit currentColor for easy theming.
const Svg = ({ children, className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {children}
  </svg>
);

const PlumbingIcon = (props) => (
  <Svg {...props}>
    <path d="M7 7h4v2H9v6a3 3 0 1 1-6 0v-1h2v1a1 1 0 0 0 2 0V9H7V7Z" fill="currentColor"/>
    <path d="M13 5h6a2 2 0 0 1 2 2v3h-2V7h-6V5Z" fill="currentColor" opacity=".85"/>
    <rect x="12" y="10" width="8" height="2" rx="1" fill="currentColor"/>
  </Svg>
);

const ElectricianIcon = (props) => (
  <Svg {...props}>
    <path d="M11 2L3 14h6l-1 8 8-12h-6l1-8Z" fill="currentColor"/>
  </Svg>
);

const CleaningIcon = (props) => (
  <Svg {...props}>
    <path d="M5 4h14v2H5z" fill="currentColor"/>
    <path d="M7 6h10l-1 10a4 4 0 0 1-3.99 3.6H11A4 4 0 0 1 7.01 16L7 6Z" fill="currentColor" opacity=".85"/>
    <path d="M9 10h6v2H9z" fill="#fff" opacity=".6"/>
  </Svg>
);

const TutoringIcon = (props) => (
  <Svg {...props}>
    <path d="M4 6l8-4 8 4-8 4-8-4Z" fill="currentColor"/>
    <path d="M12 10l8-4v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6l8 4Z" fill="currentColor" opacity=".85"/>
  </Svg>
);

const PhotographyIcon = (props) => (
  <Svg {...props}>
    <rect x="3" y="7" width="18" height="12" rx="3" fill="currentColor"/>
    <circle cx="12" cy="13" r="4" fill="#fff"/>
    <rect x="8" y="4" width="4" height="3" rx="1" fill="currentColor"/>
  </Svg>
);

const CateringIcon = (props) => (
  <Svg {...props}>
    <path d="M4 14h16a6 6 0 0 0-12 0Z" fill="currentColor"/>
    <rect x="3" y="14" width="18" height="2" rx="1" fill="currentColor"/>
    <rect x="6" y="17" width="12" height="2" rx="1" fill="currentColor" opacity=".85"/>
  </Svg>
);

const HomeRepairIcon = (props) => (
  <Svg {...props}>
    <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z" fill="currentColor"/>
  </Svg>
);

const BeautyIcon = (props) => (
  <Svg {...props}>
    <path d="M12 3c-3 3-3 6 0 9 3-3 3-6 0-9Z" fill="currentColor"/>
    <path d="M6 12c4 0 6 2 6 6-4 0-6-2-6-6Z" fill="currentColor" opacity=".85"/>
    <path d="M18 12c-4 0-6 2-6 6 4 0 6-2 6-6Z" fill="currentColor" opacity=".85"/>
  </Svg>
);

const PetCareIcon = (props) => (
  <Svg {...props}>
    <circle cx="7" cy="9" r="2" fill="currentColor"/>
    <circle cx="12" cy="7" r="2" fill="currentColor"/>
    <circle cx="17" cy="9" r="2" fill="currentColor"/>
    <path d="M6 16c2-3 10-3 12 0-2 3-10 3-12 0Z" fill="currentColor"/>
  </Svg>
);

const GardeningIcon = (props) => (
  <Svg {...props}>
    <path d="M7 14c0-3 2-6 5-7 3 1 5 4 5 7H7Z" fill="currentColor"/>
    <rect x="11" y="14" width="2" height="6" rx="1" fill="currentColor"/>
    <path d="M5 16h14v2H5z" fill="currentColor" opacity=".85"/>
  </Svg>
);

const DefaultIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none"/>
    <path d="M12 7v10M7 12h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </Svg>
);

export const CATEGORY_ICONS = {
  'Plumbing': PlumbingIcon,
  'Electrician': ElectricianIcon,
  'Cleaning': CleaningIcon,
  'Tutoring': TutoringIcon,
  'Photography': PhotographyIcon,
  'Catering': CateringIcon,
  'Home Repair': HomeRepairIcon,
  'Beauty & Wellness': BeautyIcon,
  'Pet Care': PetCareIcon,
  'Gardening': GardeningIcon,
  default: DefaultIcon,
};

export default CATEGORY_ICONS;