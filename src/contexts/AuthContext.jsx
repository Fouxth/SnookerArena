import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            if (API.isAuthenticated()) {
                const userData = await API.getUser();
                if (!userData.isGuest) {
                    setUser(userData);
                    setIsAuthenticated(true);
                }
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const result = await API.login(email, password);
        setUser(result.user);
        setIsAuthenticated(true);
        return result;
    };

    const register = async (username, email, password) => {
        const result = await API.register(username, email, password);
        setUser(result.user);
        setIsAuthenticated(true);
        return result;
    };

    const logout = async () => {
        await API.logout();
        setUser(null);
        setIsAuthenticated(false);
    };

    const refreshUser = async () => {
        try {
            const userData = await API.getUser();
            if (!userData.isGuest) {
                setUser(userData);
            }
        } catch (error) {
            console.error('Refresh user failed:', error);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            loading,
            isAuthenticated,
            login,
            register,
            logout,
            refreshUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
