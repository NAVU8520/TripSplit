import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Mail, RefreshCw, CheckCircle } from 'lucide-react';

const EmailVerification: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email || '';
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleResend = async () => {
        setLoading(true);
        setMessage('');
        setError('');

        try {
            await api.post('/auth/resend-verification', { email });
            setMessage('Verification email sent! Please check your inbox.');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to resend email');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
            <div className="max-w-md w-full">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Mail className="w-8 h-8 text-blue-600" />
                    </div>

                    <h2 className="text-2xl font-bold mb-2">Check your email</h2>
                    <p className="text-gray-600 mb-6">
                        We've sent a verification link to <strong>{email}</strong>
                    </p>

                    <div className="bg-blue-50 p-4 rounded-lg mb-6 text-left">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div className="text-sm text-gray-700">
                                <p className="font-medium mb-1">Next steps:</p>
                                <ol className="list-decimal list-inside space-y-1">
                                    <li>Check your inbox (and spam folder)</li>
                                    <li>Click the verification link in the email</li>
                                    <li>Return here to log in</li>
                                </ol>
                            </div>
                        </div>
                    </div>

                    {message && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <button
                        onClick={handleResend}
                        disabled={loading}
                        className="w-full mb-3 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Sending...' : 'Resend verification email'}
                    </button>

                    <button
                        onClick={() => navigate('/login')}
                        className="w-full py-3 px-4 bg-primary text-white rounded-lg hover:bg-gray-800 transition-colors"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EmailVerification;
