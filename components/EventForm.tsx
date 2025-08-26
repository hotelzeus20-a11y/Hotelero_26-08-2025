import React, { useState, useEffect } from 'react';
import { Event } from '../types';
import { generateHotelContent } from '../services/geminiService';
import { SparklesIcon } from './Icons';
import Input from './ui/Input';
import Button from './ui/Button';

// In a real app, this would be determined by a feature flag or env variable
const isAiEnabled = !!process.env.API_KEY;

interface EventFormProps {
  event: Partial<Event> | null;
  onSave: (event: Partial<Event>) => void;
  onCancel: () => void;
}

const EventForm: React.FC<EventFormProps> = ({ event, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Event>>(event || {});
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFormData(event || {});
  }, [event]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateDescription = async () => {
    if (!formData.name) {
      setError("Por favor, introduce un nombre para el evento primero.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    try {
      const prompt = `Genera una descripción atractiva y concisa para un evento en un hotel llamado "${formData.name}". Incluye posibles actividades o el ambiente del evento. La descripción debe ser en español y no exceder las 40 palabras.`;
      const generatedDescription = await generateHotelContent(prompt);
      setFormData(prev => ({ ...prev, description: generatedDescription }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Nombre del Evento" name="name" id="name" value={formData.name || ''} onChange={handleChange} required placeholder="Ej: Noche de Jazz en el Lobby" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Fecha" type="date" name="date" id="date" value={formData.date || ''} onChange={handleChange} required />
        <Input label="Hora" type="time" name="time" id="time" value={formData.time || ''} onChange={handleChange} required />
      </div>
      <Input label="Ubicación" name="location" id="location" value={formData.location || ''} onChange={handleChange} required placeholder="Ej: Salón Principal" />

      <div>
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="description" className="block text-sm font-medium text-text-primary">Descripción</label>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleGenerateDescription}
            disabled={isGenerating || !isAiEnabled}
            title={!isAiEnabled ? "La clave de API de Gemini no está configurada" : "Sugerir con IA"}
          >
            <SparklesIcon className="w-4 h-4 mr-1.5" />
            {isGenerating ? 'Generando...' : 'Sugerir Ideas'}
          </Button>
        </div>
        <textarea
          name="description"
          id="description"
          rows={4}
          value={formData.description || ''}
          onChange={handleChange}
          className="block w-full px-3 py-2 bg-ui-surface border border-ui-border rounded-lg shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition"
          placeholder="Ej: Disfrute de una velada elegante con música de jazz en vivo, cócteles especiales y un ambiente sofisticado."
        />
        {error && <p className="text-sm text-danger mt-1">{error}</p>}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={isGenerating}>Guardar Evento</Button>
      </div>
    </form>
  );
};

export default EventForm;
