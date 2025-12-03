import React, { createContext, useContext, useState } from 'react';

interface ModeContextType {
  mode: string;
  setMode: (mode: string) => void;
}

const ModeContext = createContext<ModeContextType>({} as ModeContextType);

export const useMode = () => useContext(ModeContext);

export const ModeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [mode, setMode] = useState<string>('reading');

  return (
    <ModeContext.Provider
      value={{
        mode,
        setMode,
      }}
    >
      {children}
    </ModeContext.Provider>
  );
};
