import React from 'react';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  breadcrumbLabel,
}) => {
  return (
    <section className="bg-[#234B38] text-[#F7F6F0] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav className="flex items-center gap-1.5 text-xs text-[#A8BEA5] mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-white transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-white font-medium">{breadcrumbLabel}</span>
        </nav>

        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A8BEA5]">
            {eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mt-2">
            {title}
          </h1>
          <p className="text-base sm:text-lg text-[#F7F6F0]/85 leading-relaxed mt-4">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
};
