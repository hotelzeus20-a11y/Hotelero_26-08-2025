import React from 'react';
import PageLayout from '../components/PageLayout';
import Card, { CardContent } from '../components/ui/Card';
import {
    AiOrchestratorIcon, LightningBoltIcon, ChatBubbleIcon, TrendingUpIcon,
    ClockIcon,
} from '../components/Icons';
import ChatOrquestador from '../components/ChatOrquestador';
import OrchestrationSimulation from '../components/OrchestrationSimulation';

// --- Component Types ---
interface StatCardProps { icon: React.ReactNode; value: string; label: string; }


// --- Reusable Components ---
const StatCard: React.FC<StatCardProps> = ({ icon, value, label }) => (
    <Card className="flex items-center gap-4 p-4">
        {icon}
        <div>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
        </div>
    </Card>
);


const GeminiAssistantPage: React.FC = () => {
    return (
        <PageLayout>
            <div className="space-y-6">
                {/* AI Orchestrator Banner */}
                <div className="bg-gradient-to-r from-accent to-primary text-white p-6 rounded-2xl shadow-lg shadow-blue-500/20 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-3 rounded-lg"><AiOrchestratorIcon className="w-8 h-8"/></div>
                        <div>
                            <h2 className="text-2xl font-bold">Orquestador IA</h2>
                            <p className="text-sm text-blue-100">Sistema de inteligencia artificial para gestión hotelera</p>
                        </div>
                    </div>
                    <LightningBoltIcon className="w-8 h-8 text-yellow-300"/>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard icon={<div className="p-3 bg-blue-100 rounded-full"><ChatBubbleIcon className="w-6 h-6 text-blue-600" /></div>} value="0" label="Alertas Hoy"/>
                    <StatCard icon={<div className="p-3 bg-green-100 rounded-full"><TrendingUpIcon className="w-6 h-6 text-green-600" /></div>} value="94%" label="Eficiencia"/>
                    <StatCard icon={<div className="p-3 bg-purple-100 rounded-full"><ClockIcon className="w-6 h-6 text-purple-600" /></div>} value="1.2s" label="Tiempo Respuesta"/>
                    <StatCard icon={<div className="p-3 bg-yellow-100 rounded-full"><LightningBoltIcon className="w-6 h-6 text-yellow-600" /></div>} value="23" label="Automatizaciones"/>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Chat Section */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardContent className="p-0">
                                <ChatOrquestador />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Insights Section */}
                    <div className="lg:col-span-1 space-y-6">
                        <OrchestrationSimulation />
                    </div>
                </div>
            </div>
        </PageLayout>
    );
};

export default GeminiAssistantPage;