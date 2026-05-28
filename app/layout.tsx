import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sukitha Rathnayake | Data Science & ML Portfolio',
  description:
    'Portfolio of Sukitha Rathnayake — aspiring Data Scientist, Machine Learning Engineer, and Data Engineering enthusiast. Explore projects in Python, ML, and data pipelines.',
  keywords: [
    'Sukitha Rathnayake',
    'Data Science',
    'Machine Learning',
    'Data Engineering',
    'Python',
    'Portfolio',
    'Internship',
    'Sri Lanka',
  ],
  authors: [{ name: 'Sukitha Rathnayake', url: 'https://github.com/sukitha2001' }],
  openGraph: {
    title: 'Sukitha Rathnayake | Data Science & ML Portfolio',
    description:
      'Aspiring Data Scientist and ML Engineer showcasing projects in machine learning, data engineering, and analytics.',
    type: 'website',
    images: [{ url: 'https://avatars.githubusercontent.com/u/124388084?v=4' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sukitha Rathnayake | Data Science & ML Portfolio',
    description: 'Aspiring Data Scientist and ML Engineer — Python, ML, Data Engineering.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
