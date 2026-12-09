
import React, {
  createContext,
  useState,
  ReactNode,
} from 'react';

// Loader Context එකට අවශ්‍ය type එක
interface LoaderContextType {
  loading: boolean;
  showLoader: () => void;
  hideLoader: () => void;
}

// Loader Context එක නිර්මාණය කිරීම
export const LoaderContext = createContext<
  LoaderContextType | undefined
>(undefined);

// Loader Provider props
interface LoaderProviderProps {
  children: ReactNode;
}

// Application එකේ global loading state එක manage කිරීම
export const LoaderProvider = ({ children }: LoaderProviderProps) => {
  const [loading, setLoading] = useState(false);

  const showLoader = () => {
    setLoading(true);
  };

  const hideLoader = () => {
    setLoading(false);
  };

  return (
    <LoaderContext.Provider
      value={{ loading, showLoader, hideLoader }}
    >
      {children}
    </LoaderContext.Provider>
  );
};
