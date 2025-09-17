import { createContext } from 'react';
import type { AppContextType } from '../lib/types';

export const AppContext = createContext<AppContextType | null>(null);
