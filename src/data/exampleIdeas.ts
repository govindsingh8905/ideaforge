export interface ExampleIdea {
  title: string;
  category: string;
  description: string;
  iconName: string;
  badge: string;
}

export const EXAMPLE_IDEAS: ExampleIdea[] = [
  {
    title: 'AI Contract Copilot for Freelancers',
    category: 'LegalTech / AI SaaS',
    description: 'An AI assistant that analyzes freelancer contracts, flags red-flag clauses, liability traps, and delayed payment terms in 10 seconds, and generates counter-clauses in plain English.',
    iconName: 'FileCheck',
    badge: 'Popular',
  },
  {
    title: 'Peer-to-Peer Home EV Charger Network',
    category: 'CleanTech / Marketplace',
    description: 'An Airbnb-style marketplace allowing EV owners to book private home charging stations in dense urban neighborhoods, enabling homeowners to monetize idle wall chargers.',
    iconName: 'Zap',
    badge: 'High Growth',
  },
  {
    title: 'Personalized Meal Prep Kit for Busy Tech Founders',
    category: 'FoodTech / D2C',
    description: 'Smart nutrition subscription that syncs with your Apple Health/Whoop data to deliver ultra-clean, 10-minute micro-meals optimized for cognitive performance and metabolic health.',
    iconName: 'Utensils',
    badge: 'Emerging',
  },
  {
    title: 'Voice-First Offline CRM for Tradesmen & Contractors',
    category: 'Vertical SaaS',
    description: 'A mobile CRM designed specifically for plumbers, electricians, and roofers to log customer notes, take photo receipts, and issue instant quotes purely via voice while wearing gloves on job sites.',
    iconName: 'Mic',
    badge: 'Underserved',
  },
  {
    title: 'Automated Figma-to-Production Shopify Theme Exporter',
    category: 'DevTools / E-commerce',
    description: 'A Figma plugin and CLI that turns complex design system components directly into pixel-perfect, accessible, schema-compliant Liquid Shopify code in one click.',
    iconName: 'Code',
    badge: 'B2B SaaS',
  },
  {
    title: 'AI Micro-Acquisition Due Diligence Platform',
    category: 'FinTech / M&A',
    description: 'An automated platform that connects to Stripe, Google Analytics, and GitHub to run instant financial audits and code health checks for buyers of sub-$500k SaaS businesses.',
    iconName: 'TrendingUp',
    badge: 'Niche Alpha',
  },
];
