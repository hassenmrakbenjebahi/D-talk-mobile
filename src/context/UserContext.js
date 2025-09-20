import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { getUserData, storeUserData, clearUserData, getAuthToken, clearAuthToken } from '../utils';
import { authService } from '../services';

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
      // First try to call the API logout endpoint
      try {
        await authService.logout();
        console.log('✅ API logout successful');
      } catch (apiError) {
        console.warn('⚠️ API logout failed, but continuing with local logout:', apiError.message);
        // Continue with local logout even if API call fails
      }

      // Always clear local data regardless of API call success
      await clearAuthToken();
      await clearUserData();
      dispatch({ type: USER_ACTIONS.CLEAR_USER });
      
      console.log('✅ Local logout completed successfully');
    } catch (error) {
      console.error('❌ Error during logout:', error);
      // Even if there's an error, try to clear local data as fallback
      try {
        await clearAuthToken();
        await clearUserData();
        dispatch({ type: USER_ACTIONS.CLEAR_USER });
        console.log('✅ Fallback local logout completed');
      } catch (fallbackError) {
        console.error('❌ Fallback logout also failed:', fallbackError);
      }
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
    isFashionDesigner: state.user?.role === 'FASHIONDESIGNER',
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
