import React from 'react';

export const Card = ({ children, className = '', hoverEffect = false, ...props }) => {
  return (
    <div
      className={`bg-card/35 backdrop-blur-xl border border-border/50 rounded-2xl p-6 md:p-8 transition-all duration-300 ${
        hoverEffect ? 'hover:border-white/10 hover:translate-y-[-4px] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]' : 'shadow-lg'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`mb-5 ${className}`}>{children}</div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-xl font-bold text-slate-100 tracking-tight ${className}`}>{children}</h3>
);

export const CardDescription = ({ children, className = '' }) => (
  <p className={`text-sm text-slate-400 mt-1.5 ${className}`}>{children}</p>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={`${className}`}>{children}</div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`mt-6 pt-5 border-t border-border/45 flex items-center justify-end gap-3.5 ${className}`}>
    {children}
  </div>
);
