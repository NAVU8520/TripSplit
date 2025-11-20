import React, { useState } from 'react';
import api from '../services/api';
import { X } from 'lucide-react';

interface AddExpenseModalProps {
    tripId: string;
    isOpen: boolean;
    onClose: () => void;
    onExpenseAdded: () => void;
    participants: any[];
    baseCurrency: string;
}

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ tripId, isOpen, onClose, onExpenseAdded, participants, baseCurrency }) => {
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');
    const [payerId, setPayerId] = useState(participants[0]?.userId || '');
    const [loading, setLoading] = useState(false);

    const [splitMethod, setSplitMethod] = useState<'EQUAL' | 'CUSTOM'>('EQUAL');
    const [customSplits, setCustomSplits] = useState<Record<string, string>>({});

    if (!isOpen) return null;

    const handleCustomSplitChange = (userId: string, value: string) => {
        setCustomSplits(prev => ({ ...prev, [userId]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let splits = undefined;
            if (splitMethod === 'CUSTOM') {
                const totalCustomAmount = Object.values(customSplits).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
                if (Math.abs(totalCustomAmount - parseFloat(amount)) > 0.01) {
                    alert(`Total split amount (${totalCustomAmount.toFixed(2)}) must match expense amount (${parseFloat(amount).toFixed(2)})`);
                    setLoading(false);
                    return;
                }

                splits = Object.entries(customSplits).map(([userId, splitAmount]) => {
                    const participant = participants.find(p => p.userId === userId);
                    return {
                        participantId: participant.id,
                        amount: parseFloat(splitAmount as string)
                    };
                });
            }

            await api.post('/expenses', {
                tripId,
                title,
                amount: parseFloat(amount),
                currency: baseCurrency,
                payerId,
                category,
                date: new Date().toISOString(),
                splits
            });
            onExpenseAdded();
            onClose();
            setTitle('');
            setAmount('');
            setCustomSplits({});
            setSplitMethod('EQUAL');
        } catch (error) {
            console.error('Failed to add expense', error);
            alert('Failed to add expense');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
                    <h3 className="text-lg font-semibold">Add Expense</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Dinner at Mario's"
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                            required
                        />
                    </div>

                    <div className="flex gap-4 mb-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount ({baseCurrency})</label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                step="0.01"
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            >
                                <option value="Food">Food</option>
                                <option value="Transport">Transport</option>
                                <option value="Lodging">Lodging</option>
                                <option value="Entertainment">Entertainment</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Paid By</label>
                        <select
                            value={payerId}
                            onChange={(e) => setPayerId(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        >
                            {participants.map((p) => (
                                <option key={p.id} value={p.userId}>
                                    {p.user.name || p.user.email}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Split Method</label>
                        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg mb-3">
                            <button
                                type="button"
                                onClick={() => setSplitMethod('EQUAL')}
                                className={`flex-1 py-1 text-sm rounded-md font-medium transition-all ${splitMethod === 'EQUAL' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Equally
                            </button>
                            <button
                                type="button"
                                onClick={() => setSplitMethod('CUSTOM')}
                                className={`flex-1 py-1 text-sm rounded-md font-medium transition-all ${splitMethod === 'CUSTOM' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Custom
                            </button>
                        </div>

                        {splitMethod === 'EQUAL' ? (
                            <p className="text-xs text-gray-500 mt-1">Currently splitting equally among all {participants.length} participants.</p>
                        ) : (
                            <div className="space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                {participants.map(p => (
                                    <div key={p.id} className="flex items-center gap-2">
                                        <span className="text-sm flex-1 truncate">{p.user.name || p.user.email}</span>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            value={customSplits[p.userId] || ''}
                                            onChange={(e) => handleCustomSplitChange(p.userId, e.target.value)}
                                            className="w-24 px-2 py-1 text-sm rounded border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                ))}
                                <div className="flex justify-between text-xs font-medium pt-2 border-t border-gray-200 mt-2">
                                    <span>Total:</span>
                                    <span className={Math.abs(Object.values(customSplits).reduce((sum, val) => sum + (parseFloat(val) || 0), 0) - parseFloat(amount || '0')) < 0.01 ? 'text-green-600' : 'text-red-600'}>
                                        {Object.values(customSplits).reduce((sum, val) => sum + (parseFloat(val) || 0), 0).toFixed(2)} / {parseFloat(amount || '0').toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-2 rounded-lg bg-primary text-white hover:bg-gray-800 font-medium"
                        >
                            {loading ? 'Adding...' : 'Add Expense'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddExpenseModal;
