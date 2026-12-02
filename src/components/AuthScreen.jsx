// Nicholas Kulju

import { useState } from "react";
import { AUTH_URL } from '../config.js'

function AuthScreen({onAuthSuccess}) {
    const [mode, setMode] = useState('login');
    const [form, setForm] = useState({ email: '', password: '', confirmPassword: ''});
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    async function handleChange(e) {
        const { name, value } = e.target;
        setForm({...form, [name]: value});
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (mode == 'register') {
            if (form.password != form.confirmPassword) { 
                setError("Passwords do not match.") 
                return;
            }
        }

        setSubmitting(true);
        const path = mode === 'login' ? 'login' : 'register';
        const res = await fetch(`${AUTH_URL}/${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: 'include',
            body: JSON.stringify({ email: form.email, password: form.password }),
        })
        .then(async (res) => {
                const data = await res.json();
                if (!res.ok) throw new Error(data.error); 
                return data;
            })
            .then((data) => {
            if (mode === 'register') {
                setMode('login');
                setForm({ ...form, password: '', confirmPassword: '' });
                setMessage('Account created. Please log in.');
            } else {
                setForm({ email: form.email, password: '', confirmPassword: '' });
                onAuthSuccess(data);
            }
        })
        .catch((err) => { setError(err.message); })
        .finally(() => { setSubmitting(false); });
    }

    return (
        <div className="auth-screen">
            <h2>{mode === 'login' ? 'Log in' : 'Sign up'}</h2>
            <form onSubmit={handleSubmit}>
            {error && <p className="status-message error">{error}</p>}
            {message && <p className="status-message loading">{message}</p>}
            <div className="form-row">
                <label>Email</label>
                <input name="email"  value={form.email} type="email" onChange={handleChange} required/>
            </div>
            <div className="form-row">
                <label>Password</label>
                <input name="password"  value={form.password} type="password" onChange={handleChange} required/>
            </div>
            { mode === 'register' && <div className="form-row">
                    <label>Confirm password</label>
                    <input name="confirmPassword"  value={form.confirmPassword} type="password" onChange={handleChange} required />
                </div>
            }
            <button type="submit" className="btn btn-primary" disabled={submitting}>{mode === 'login' ? 'Log in' : 'Create Account'}</button>
            </form>
            <button type="button" className="auth-toggle"
                onClick={() => {
                    setError('')
                    setMessage('')
                    setMode(mode === 'login' ? 'register' : 'login')
                    setForm({ ...form, password: '', confirmPassword: '' });
                }}>
                {mode === 'login' ? 'Need an account? Sign up' : 'Have an account? Log in'}
            </button>
        </div>
    );
}


export default AuthScreen;