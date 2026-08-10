import { createContext, useContext, useState } from 'react';

const LimitAlertContext = createContext(null);

export function LimitAlertProvider({ children }) {
  const [limitAlert, setLimitAlert] = useState(null);

  const showLimitAlert = (alertData) => {
    setLimitAlert(alertData);
  };

  const closeLimitAlert = () => {
    setLimitAlert(null);
  };

  return (
    <LimitAlertContext.Provider value={{ showLimitAlert, closeLimitAlert, limitAlert }}>
      {children}
    </LimitAlertContext.Provider>
  );
}

export const useLimitAlert = () => useContext(LimitAlertContext);
