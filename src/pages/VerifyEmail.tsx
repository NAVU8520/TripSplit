import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

const VerifyEmail: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        verifyEmail();
    }, [token]);

    const verifyEmail = async () => {
        if (!token) {
            setStatus('error');
            setMessage('Invalid verification link');
            return;
        }

        try {
            const response = await api.get(`/auth/verify/${token}`);
            setStatus('success');
            setMessage(response.data.message || 'Email verified successfully!');
        } catch (error: any) {
            setStatus('error');
            setMessage(error.response?.data?.error || 'Verification failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
            <div className="max-w-md w-full">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
                    {status === 'loading' && (
                        <>
                            <Loader className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
                            <h2 className="text-2xl font-bold mb-2">Verifying your email...</h2>
                            <p className="text-gray-600">Please wait a moment</p>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-10 h-10 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2 text-green-700">Email Verified!</h2>
                            <p className="text-gray-600 mb-6">{message}</p>
                            <button
                                onClick={() => navigate('/login')}
                                className="w-full py-3 px-4 bg-primary text-white rounded-lg hover:bg-gray-800 transition-colors"
                            >
                                Continue to Login
                            </button>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <XCircle className="w-10 h-10 text-red-600" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2 text-red-700">Verification Failed</h2>
                            <p className="text-gray-600 mb-6">{message}</p>
                            <div className="space-y-3">
                                <button
                                    onClick={() => navigate('/signup')}
                                    className="w-full py-3 px-4 bg-primary text-white rounded-lg hover:bg-gray-800 transition-colors"
                                >
                                    Sign Up Again
                                </button>
                                <button
                                    onClick={() => navigate('/login')}
                                    className="w-full py-3 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    Back to Login
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
