import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { encryptItem, decryptItem } from '../utils/cryptoUtils';

const VaultContext = createContext();

export const VaultProvider = ({ children }) => {
    const { user, masterKey, api } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchVault = useCallback(async () => {
        if (!masterKey || !api) return;
        setLoading(true);
        try {
            const { data } = await api.get('/vault');
            
            // Decrypt each item in the results using the masterKey (only in RAM)
            const decryptedItems = data.data.map(item => {
                try {
                    const decrypted = decryptItem(item.encryptedData, item.iv, masterKey);
                    return { ...item, ...decrypted };
                } catch (e) {
                    console.error('Decryption failed for item:', item._id, e);
                    return { ...item, decryptionFailed: true };
                }
            });
            
            setItems(decryptedItems);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch vault');
        } finally {
            setLoading(false);
        }
    }, [masterKey, api]);

    useEffect(() => {
        if (masterKey) fetchVault();
        else setItems([]);
    }, [masterKey, fetchVault]);

    const addItem = async (itemData, itemType = 'login') => {
        if (!masterKey) throw new Error('Vault is locked — no master key in memory');
        
        // Encrypt itemData using masterKey before sending to API
        const { encryptedData, iv } = encryptItem(itemData, masterKey);
        
        const { data } = await api.post('/vault', { encryptedData, iv, itemType });
        setItems(prev => [{ ...data.data, ...itemData }, ...prev]);
        return data.data;
    };

    const editItem = async (id, itemData, itemType = 'login') => {
        if (!masterKey) throw new Error('Vault is locked');
        
        const { encryptedData, iv } = encryptItem(itemData, masterKey);
        
        const { data } = await api.put(`/vault/${id}`, { encryptedData, iv, itemType });
        setItems(prev => prev.map(item => item._id === id ? { ...data.data, ...itemData } : item));
        return data.data;
    };

    const removeItem = async (id) => {
        await api.delete(`/vault/${id}`);
        setItems(prev => prev.filter(item => item._id !== id));
    };

    return (
        <VaultContext.Provider value={{ items, loading, error, fetchVault, addItem, editItem, removeItem }}>
            {children}
        </VaultContext.Provider>
    );
};

export const useVault = () => useContext(VaultContext);
