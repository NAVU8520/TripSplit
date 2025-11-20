import React, { useState } from 'react';
import api from '../services/api';
import { X, UserPlus, Search, CheckCircle } from 'lucide-react';

interface AddParticipantModalProps {
    tripId: string;
    isOpen: boolean;
    onClose: () => void;
    onParticipantAdded: () => void;
}

const AddParticipantModal: React.FC<AddParticipantModalProps> = ({ tripId, isOpen, onClose, onParticipantAdded }) => {
    const [customerId, setCustomerId] = useState('');
    const [lookedUpUser, setLookedUpUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [lookupLoading, setLookupLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleLookup = async () => {
        if (!customerId.trim()) {
            setError('Please enter a customer ID');
            return;
        }

        setLookupLoading(true);
        setError('');
        setLookedUpUser(null);

        try {
            const response = await api.get(`/users/by-customer-id/${customerId.trim()}`);
            setLookedUpUser(response.data);
        } catch (err: any) {
            setError(err.response?.data?.error || 'User not found with this customer ID');
        } finally {
            setLookupLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!lookedUpUser) {
            setError('Please lookup a user first');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await api.post(`/trips/${tripId}/participants`, {
                customerId: customerId.trim(),
            });
            onParticipantAdded();
            onClose();
            setCustomerId('');
            setLookedUpUser(null);
        } catch (error: any) {
            console.error('Failed to add participant', error);
            const errorMessage = error.response?.data?.error || 'Failed to add participant';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setCustomerId('');
        setLookedUpUser(null);
        setError('');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <UserPlus className="w-5 h-5" />
                        Add Participant
                    </h3>
                    <button onClick={handleClose} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Customer ID *
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={customerId}
                                onChange={(e) => {
                                    setCustomerId(e.target.value);
                                    setLookedUpUser(null);
                                    setError('');
                                }}
                                placeholder="e.g., J123456789"
                                className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                                required
                            />
                            <button
                                type="button"
                                onClick={handleLookup}
                                disabled={lookupLoading || !customerId.trim()}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
                            >
                                <Search className="w-4 h-4" />
                                {lookupLoading ? 'Looking...' : 'Lookup'}
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            Enter the customer ID of the person you want to add
                        </p>
                    </div>

                    {lookedUpUser && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-start gap-2">
                                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="font-semibold text-green-900">{lookedUpUser.name || 'User'}</p>
                                    <p className="text-sm text-green-700">{lookedUpUser.email}</p>
                                    <p className="text-xs text-green-600 font-mono mt-1">ID: {lookedUpUser.customerId}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !lookedUpUser}
                            className="flex-1 py-2 rounded-lg bg-primary text-white hover:bg-gray-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Adding...' : 'Add Participant'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddParticipantModal;
