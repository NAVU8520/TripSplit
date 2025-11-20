
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import AddExpenseModal from '../components/AddExpenseModal';
import AddParticipantModal from '../components/AddParticipantModal';
import { Plus, UserPlus, Users, DollarSign, ArrowRight } from 'lucide-react';

const TripDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [trip, setTrip] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isParticipantModalOpen, setIsParticipantModalOpen] = useState(false);

    const fetchTrip = async () => {
        try {
            const res = await api.get(`/trips/${id}`);
            setTrip(res.data);
        } catch (error) {
            console.error('Failed to fetch trip', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchTrip();
        }
    }, [id]);

    if (loading) return <div>Loading...</div>;
    if (!trip) return <div>Trip not found</div>;

    return (
        <div className="pb-20">
            <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2">{trip.name}</h1>
                <p className="text-gray-500">Base Currency: {trip.baseCurrency}</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Participants ({trip.participants?.length || 0})
                    </h3>
                    <button
                        onClick={() => setIsParticipantModalOpen(true)}
                        className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-1"
                    >
                        <UserPlus className="w-4 h-4" />
                        Add
                    </button>
                </div>

                {trip.participants && trip.participants.length > 0 ? (
                    <div className="space-y-2">
                        {trip.participants.map((participant: any) => (
                            <div key={participant.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                    {participant.user.name?.[0]?.toUpperCase() || participant.user.email[0].toUpperCase()}
                                </div>
                                <div>
                                    <div className="font-medium">{participant.user.name || 'Unknown'}</div>
                                    <div className="text-xs text-gray-500">{participant.user.email}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-400 text-center py-4">No participants yet</p>
                )}
            </div>

            {trip.settlements && trip.settlements.length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <DollarSign className="w-5 h-5" />
                        <h3 className="text-lg font-semibold">Balances</h3>
                    </div>

                    <div className="space-y-3">
                        {trip.settlements.map((settlement: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-green-50 rounded-lg border border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold">
                                        {settlement.from.name?.[0]?.toUpperCase() || settlement.from.email[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="font-medium text-sm">{settlement.from.name || settlement.from.email}</div>
                                        <div className="text-xs text-gray-500">owes</div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="text-lg font-bold text-primary">
                                        {settlement.amount.toFixed(2)} {trip.baseCurrency}
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-gray-400" />
                                </div>

                                <div className="flex items-center gap-3">
                                    <div>
                                        <div className="font-medium text-sm text-right">{settlement.to.name || settlement.to.email}</div>
                                        <div className="text-xs text-gray-500 text-right">receives</div>
                                    </div>
                                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold">
                                        {settlement.to.name?.[0]?.toUpperCase() || settlement.to.email[0].toUpperCase()}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {trip.settlements.length === 0 && (
                        <p className="text-gray-400 text-center py-4">All settled up! 🎉</p>
                    )}
                </div>
            )}

            {trip.settlements && trip.settlements.length === 0 && trip.expenses && trip.expenses.length > 0 && (
                <div className="bg-green-50 p-4 rounded-xl border border-green-200 mb-6">
                    <div className="flex items-center gap-2 text-green-700">
                        <DollarSign className="w-5 h-5" />
                        <p className="font-medium">All settled up! Everyone has paid their fair share. 🎉</p>
                    </div>
                </div>
            )}

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Expenses</h3>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors"
                    >
                        Add New
                    </button>
                </div>

                {trip.expenses && trip.expenses.length > 0 ? (
                    <ul className="space-y-3">
                        {trip.expenses.map((expense: any) => (
                            <li key={expense.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-100">
                                <div>
                                    <div className="font-medium">{expense.title}</div>
                                    <div className="text-xs text-gray-500">Paid by {expense.payer.name}</div>
                                </div>
                                <div className="font-semibold">
                                    {expense.amount.toFixed(2)} {expense.currency}
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-400 text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                        No expenses yet
                    </p>
                )}
            </div>

            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-800 transition-transform hover:scale-105 active:scale-95"
            >
                <Plus className="w-6 h-6" />
            </button>

            {trip && (
                <AddExpenseModal
                    tripId={trip.id}
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onExpenseAdded={fetchTrip}
                    participants={trip.participants}
                    baseCurrency={trip.baseCurrency}
                />
            )}

            {trip && (
                <AddParticipantModal
                    tripId={trip.id}
                    isOpen={isParticipantModalOpen}
                    onClose={() => setIsParticipantModalOpen(false)}
                    onParticipantAdded={fetchTrip}
                />
            )}
        </div>
    );
};

export default TripDetails;

