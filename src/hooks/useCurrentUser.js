// Nicholas Kulju

import { useState, useEffect } from 'react';
import { AUTH_URL } from '../config.js'

export default function useCurrentUser() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${AUTH_URL}/me`, {
        credentials: "include",
        })
            .then(res => (res.ok ? res.json() : null))
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);
    return { user, setUser, loading };
}