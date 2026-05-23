// Script pour corriger rapidement la navigation en remplaçant les hooks API par des données mockées

export const createMockModule = (moduleName, mockData = []) => {
  return {
    data: { data: mockData },
    loading: false,
    error: null,
    execute: () => Promise.resolve({ data: mockData })
  };
};

export const useMockData = (mockData) => {
  return {
    data: { data: mockData },
    loading: false,
    error: null,
    execute: () => Promise.resolve({ data: mockData })
  };
};

// Fonction pour créer un module qui fonctionne avec le contexte App
export const createContextModule = (useApp, dataKey) => {
  const { [dataKey]: data } = useApp();
  return {
    data: { data },
    loading: false,
    error: null,
    execute: () => Promise.resolve({ data })
  };
};
