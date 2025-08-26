import React, { useState, useEffect } from 'react';
import { Reservation } from '../types';
import { generateHotelContent } from '../services/geminiService';
import { SparklesIcon } from './Icons';
import Input from './ui/Input';
import Select from './ui/Select';
import Button from './ui/Button';

// In a real app, this would be determined by a feature flag or env variable
const isAiEnabled = !!process.env.API_KEY;

interface ReservationFormProps {
  reservation: Partial<Reservation> | null;
  onSave: (reservation: Partial<Reservation>) => void;
  onCancel: () => void;
}

const ReservationForm: React.FC<ReservationFormProps> = ({ reservation, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Reservation>>(reservation || {});
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFormData(reservation || {});
  }, [reservation]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const isNumeric = ['numberOfGuests', 'totalAmount'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNumeric ? Number(value) : value }));
  };

  const handleGenerateMessage = async () => {
    if (!formData.guestName) {
      setError("Por favor, introduce un nombre de huésped primero.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    try {
      const prompt = `Eres un asistente de hotel amigable. Escribe un mensaje de bienvenida corto y personalizado para un huésped llamado "${formData.guestName}". Se hospedarán en una habitación tipo "${formData.roomType}". El tono debe ser cálido y profesional. El mensaje debe ser en español.`;
      const generatedMessage = await generateHotelContent(prompt);
      setFormData(prev => ({ ...prev, welcomeMessage: generatedMessage }));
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
      <Input label="Nombre del Huésped" name="guestName" id="guestName" value={formData.guestName || ''} onChange={handleChange} required />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Fecha de Check-in" type="date" name="checkInDate" id="checkInDate" value={formData.checkInDate || ''} onChange={handleChange} required />
        <Input label="Fecha de Check-out" type="date" name="checkOutDate" id="checkOutDate" value={formData.checkOutDate || ''} onChange={handleChange} required />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Número de Habitación" name="roomNumber" id="roomNumber" value={formData.roomNumber || ''} onChange={handleChange} required />
        <Select label="Tipo de Habitación" name="roomType" id="roomType" value={formData.roomType || ''} onChange={handleChange} required>
          <option value="">Seleccionar Tipo</option>
          <option value="Standard King">Standard King</option>
          <option value="Deluxe Queen">Deluxe Queen</option>
          <option value="Suite">Suite</option>
          <option value="Family Room">Family Room</option>
        </Select>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="welcomeMessage" className="block text-sm font-medium text-text-primary">Mensaje de Bienvenida (Opcional)</label>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleGenerateMessage}
            disabled={isGenerating || !isAiEnabled}
            title={!isAiEnabled ? "La clave de API de Gemini no está configurada" : "Generar con IA"}
          >
            <SparklesIcon className="w-4 h-4 mr-1.5" />
            {isGenerating ? 'Generando...' : 'Generar con IA'}
          </Button>
        </div>
        <textarea
          name="welcomeMessage"
          id="welcomeMessage"
          rows={4}
          value={formData.welcomeMessage || ''}
          onChange={handleChange}
          className="block w-full px-3 py-2 bg-ui-surface border border-ui-border rounded-lg shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition"
          placeholder="Ej: ¡Hola [Nombre]! Le damos la bienvenida a Hotelero Pro. Esperamos que disfrute su estancia en su habitación [Tipo de Habitación]."
        />
        {error && <p className="text-sm text-danger mt-1">{error}</p>}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={isGenerating}>Guardar Reserva</Button>
      </div>
    </form>
  );
};

export default ReservationForm;
