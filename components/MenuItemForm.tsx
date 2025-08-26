import React, { useState, useEffect } from 'react';
import { MenuItem } from '../types';
import { generateHotelContent } from '../services/geminiService';
import { SparklesIcon } from './Icons';
import Input from './ui/Input';
import Button from './ui/Button';

// In a real app, this would be determined by a feature flag or env variable
const isAiEnabled = !!process.env.API_KEY;

interface MenuItemFormProps {
  item: Partial<MenuItem> | null;
  onSave: (item: Partial<MenuItem>) => void;
  onCancel: () => void;
}

const MenuItemForm: React.FC<MenuItemFormProps> = ({ item, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<MenuItem>>(item || {});
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFormData(item || {});
  }, [item]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'price' ? parseFloat(value) : value }));
  };

  const handleGenerateDescription = async () => {
    if (!formData.name) {
      setError("Por favor, introduce un nombre para el platillo primero.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    try {
      const prompt = `Genera una descripción de menú corta y apetitosa para un platillo llamado "${formData.name}". El platillo es de la categoría "${formData.category || 'general'}". La descripción debe ser en español y no debe superar las 25 palabras.`;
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
      <Input label="Nombre del Platillo" name="name" id="name" value={formData.name || ''} onChange={handleChange} required />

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
            {isGenerating ? 'Generando...' : 'Sugerir con IA'}
          </Button>
        </div>
        <textarea
          name="description"
          id="description"
          rows={3}
          value={formData.description || ''}
          onChange={handleChange}
          className="block w-full px-3 py-2 bg-ui-surface border border-ui-border rounded-lg shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition"
          placeholder="Ej: Tiernas costillas de cerdo bañadas en nuestra salsa barbacoa casera, servidas con papas fritas."
        />
        {error && <p className="text-sm text-danger mt-1">{error}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Precio ($)" type="number" name="price" id="price" min="0" step="0.01" value={formData.price || ''} onChange={handleChange} required />
        <Input label="Categoría" name="category" id="category" value={formData.category || ''} onChange={handleChange} required placeholder="Ej: Carnes, Pastas, Postres" />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={isGenerating}>Guardar Platillo</Button>
      </div>
    </form>
  );
};

export default MenuItemForm;
