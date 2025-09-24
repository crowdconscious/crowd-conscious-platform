import React from 'react';

interface NewLayoutProps {
  children: React.ReactNode;
  [key: string]: any;
}

const NewLayout: React.FC<NewLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
};

export default NewLayout;
