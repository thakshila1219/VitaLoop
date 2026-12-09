
import React from 'react';

import { AuthProvider } from './src/context/AuthContext';
import { LoaderProvider } from './src/context/LoaderContext';

import AppNavigator from './src/navigation/AppNavigator';
import Loader from './src/components/Loader';

export default function App() {
  return (
    <AuthProvider>
      <LoaderProvider>
        <AppNavigator />
        <Loader />
      </LoaderProvider>
    </AuthProvider>
  );
}
