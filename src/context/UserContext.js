import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { getUserData, storeUserData, clearUserData, getAuthToken, clearAuthToken } from '../utils';

// User Context
const UserContext = createContext();

// User Actions
export const USER_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_USER: 'SET_USER',
  CLEAR_USER: 'CLEAR_USER',
  UPDATE_USER: 'UPDATE_USER',
};

// Initial State
const initialState = {
  user: null,
  isLoading: true,
  isAuthenticated: false,
};

// User Reducer
const userReducer = (state, action) => {
  switch (action.type) {
    case USER_ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };
    
    case USER_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        isLoading: false,
      };
    
    case USER_ACTIONS.CLEAR_USER:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      };
    
    case USER_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    
    default:
      return state;
  }
};

// User Provider Component
export const UserProvider = ({ children }) => {
  const [state, dispatch] = useReducer(userReducer, initialState);

  // Initialize user data on app start
  useEffect(() => {
    initializeUser();
  }, []);

  const initializeUser = async () => {
    try {
      dispatch({ type: USER_ACTIONS.SET_LOADING, payload: true });
      
      const token = await getAuthToken();
      if (!token) {
        dispatch({ type: USER_ACTIONS.CLEAR_USER });
        return;
      }

      const userData = await getUserData();
      if (userData) {
        dispatch({ type: USER_ACTIONS.SET_USER, payload: userData });
      } else {
        dispatch({ type: USER_ACTIONS.CLEAR_USER });
      }
    } catch (error) {
      console.error('Error initializing user:', error);
      dispatch({ type: USER_ACTIONS.CLEAR_USER });
    }
  };

  const login = async (userData) => {
    try {
      await storeUserData(userData);
      dispatch({ type: USER_ACTIONS.SET_USER, payload: userData });
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await clearAuthToken();
      await clearUserData();
      dispatch({ type: USER_ACTIONS.CLEAR_USER });
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  };

  const updateUser = async (updates) => {
    try {
      const currentUser = state.user;
      const updatedUser = { ...currentUser, ...updates };
      
      await storeUserData(updatedUser);
      dispatch({ type: USER_ACTIONS.UPDATE_USER, payload: updates });
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const value = {
    ...state,
    login,
    logout,
    updateUser,
    initializeUser,
    // Convenience getters
    userRole: state.user?.role,
    userEmail: state.user?.email,
    isDesigner: state.user?.role === 'DESIGNER',
    isFashionDesigner: state.user?.role === 'FASHION_DESIGNER',
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

// Custom Hook to use User Context
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export default UserContext;
