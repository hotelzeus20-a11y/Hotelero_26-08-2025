import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Room, RoomStatus } from '../types';
import { initialRooms } from '../data/mockData';
import PageLayout from '../components/PageLayout';
import Card from '../components/ui/Card';
import { cn } from '../utils/cn';
import {
    KeyIcon,
    CheckCircleIcon,
    UserCircleIcon,
    ExclamationCircleIcon,
    BroomIcon,
    WrenchIcon,
    LockClosedIcon,
    ChevronDownIcon
} from '../components/Icons';

// --- Configuration for Room Status Visuals ---
const statusConfig: Record<RoomStatus, { icon: React.FC<any>; classes: string; label: string }> = {
    [RoomStatus.Disponible]: { icon: CheckCircleIcon, classes: 'bg-success-light text-success-dark border-success/30', label: 'Disponible' },
    [RoomStatus.Ocupada]: { icon: UserCircleIcon, classes: 'bg-info-light text-info-dark border-info/30', label: 'Ocupada' },
    [RoomStatus.Sucia]: { icon: ExclamationCircleIcon, classes: 'bg-warning-light text-warning-dark border-warning/30', label: 'Sucia' },
    [RoomStatus.EnLimpieza]: { icon: BroomIcon, classes: 'bg-accent-light text-accent-dark border-accent/30', label: 'En Limpieza' },
    [RoomStatus.Mantenimiento]: { icon: WrenchIcon, classes: 'bg-danger-light text-danger-dark border-danger/30', label: 'Mantenimiento' },
    [RoomStatus.Bloqueada]: { icon: LockClosedIcon, classes: 'bg-slate-200 text-slate-600 border-slate-400/30', label: 'Bloqueada' },
};

const roomTypes = ['Todos', 'Premium', 'Ejecutiva', 'Estandar'];
const roomStatuses = ['Todos', ...Object.values(RoomStatus)];


// --- Reusable Sub-components ---

const RoomCard: React.FC<{ room: Room; onStatusChange: (id: string, newStatus: RoomStatus) => void }> = ({ room, onStatusChange }) => {
    const config = statusConfig[room.status];
    const Icon = config.icon;

    // Deconstruct class strings for easier and more explicit use
    const [bgColor, textColor, borderColor] = config.classes.split(' ');

    return (
        <Card className={cn(
            "p-0 overflow-hidden flex flex-col border-l-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
            borderColor // This applies color to the existing left border
        )}>
            <div className="p-4 flex-grow">
                <div className="flex justify-between items-start">
                    <h3 className="text-2xl font-bold text-slate-800 flex items-center">
                        <KeyIcon className="w-5 h-5 mr-2 text-slate-400"/>
                        {room.number}
                    </h3>
                    <div className={cn("px-3 py-1 text-xs font-semibold rounded-full flex items-center gap-1.5", config.classes)}>
                      <Icon className="w-4 h-4" />
                      {config.label}
                    </div>
                </div>
                <div className="mt-2 text-sm text-slate-500">
                    <p><span className="font-medium text-slate-600">{room.type}</span> - {room.description}</p>
                </div>
            </div>
            <div className={cn("px-4 py-2 border-t", bgColor, borderColor)}>
                <select
                  id={`status-change-${room.id}`}
                  value={room.status}
                  onChange={(e) => onStatusChange(room.id, e.target.value as RoomStatus)}
                  className={cn(
                    "w-full text-sm py-1 bg-transparent border-0 focus:ring-0 cursor-pointer font-semibold",
                    textColor
                  )}
                  aria-label={`Change status for room ${room.number}`}
                >
                  {Object.values(RoomStatus).map(status => (
                    <option key={status} value={status} className="bg-white text-slate-800">{status}</option>
                  ))}
                </select>
            </div>
        </Card>
    );
};


// --- Main Page Component ---
const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [typeFilter, setTypeFilter] = useState<string>('Todos');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [openFilter, setOpenFilter] = useState<'type' | 'status' | null>(null);

  const typeFilterRef = useRef<HTMLDivElement>(null);
  const statusFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openFilter === 'type' && typeFilterRef.current && !typeFilterRef.current.contains(event.target as Node)) {
        setOpenFilter(null);
      }
      if (openFilter === 'status' && statusFilterRef.current && !statusFilterRef.current.contains(event.target as Node)) {
        setOpenFilter(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openFilter]);


  const handleStatusChange = (roomId: string, newStatus: RoomStatus) => {
    setRooms(rooms.map(room => room.id === roomId ? { ...room, status: newStatus } : room));
  };

  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      const typeMatch = typeFilter === 'Todos' || room.type === typeFilter;
      const statusMatch = statusFilter === 'Todos' || room.status === statusFilter;
      return typeMatch && statusMatch;
    });
  }, [rooms, typeFilter, statusFilter]);

  const groupedByFloor = useMemo(() => {
    return filteredRooms.reduce((acc, room) => {
      (acc[room.floor] = acc[room.floor] || []).push(room);
      return acc;
    }, {} as Record<number, Room[]>);
  }, [filteredRooms]);

  return (
    <PageLayout>
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Type Filter Dropdown */}
                <div className="relative w-full sm:w-auto" ref={typeFilterRef}>
                    <button
                        onClick={() => setOpenFilter(openFilter === 'type' ? null : 'type')}
                        className="w-full sm:w-52 flex items-center justify-between px-4 py-2 bg-white border border-slate-300/70 rounded-xl shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50"
                        aria-haspopup="listbox"
                        aria-expanded={openFilter === 'type'}
                    >
                        <span>Tipo: <span className="font-semibold">{typeFilter}</span></span>
                        <ChevronDownIcon className={cn("w-4 h-4 text-slate-400 transition-transform", openFilter === 'type' && "rotate-180")} />
                    </button>
                    {openFilter === 'type' && (
                        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-xl border border-slate-200/80 p-1 animate-fade-in" role="listbox">
                            {roomTypes.map(type => (
                                <button
                                    key={type}
                                    onClick={() => { setTypeFilter(type); setOpenFilter(null); }}
                                    className={cn(
                                        "w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors",
                                        typeFilter === type ? 'bg-primary-light text-primary font-semibold' : 'text-slate-700 hover:bg-slate-100'
                                    )}
                                    role="option"
                                    aria-selected={typeFilter === type}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Status Filter Dropdown */}
                <div className="relative w-full sm:w-auto" ref={statusFilterRef}>
                    <button
                        onClick={() => setOpenFilter(openFilter === 'status' ? null : 'status')}
                        className="w-full sm:w-52 flex items-center justify-between px-4 py-2 bg-white border border-slate-300/70 rounded-xl shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50"
                        aria-haspopup="listbox"
                        aria-expanded={openFilter === 'status'}
                    >
                        <span>Estado: <span className="font-semibold">{statusFilter}</span></span>
                        <ChevronDownIcon className={cn("w-4 h-4 text-slate-400 transition-transform", openFilter === 'status' && "rotate-180")} />
                    </button>
                    {openFilter === 'status' && (
                        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-xl border border-slate-200/80 p-1 animate-fade-in max-h-60 overflow-y-auto" role="listbox">
                            {roomStatuses.map(status => (
                                <button
                                    key={status}
                                    onClick={() => { setStatusFilter(status); setOpenFilter(null); }}
                                    className={cn(
                                        "w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors",
                                        statusFilter === status ? 'bg-primary-light text-primary font-semibold' : 'text-slate-700 hover:bg-slate-100'
                                    )}
                                    role="option"
                                    aria-selected={statusFilter === status}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <p className="text-sm text-slate-500 font-medium pt-2">
                Mostrando {filteredRooms.length} de {initialRooms.length} habitaciones.
            </p>

            {Object.keys(groupedByFloor).length > 0 ? (
                <div className="space-y-8">
                    {Object.entries(groupedByFloor).sort(([a], [b]) => Number(a) - Number(b)).map(([floor, floorRooms]) => (
                        <div key={floor}>
                            <h2 className="text-xl font-bold text-slate-800 pb-2 mb-4 border-b-2 border-slate-200">
                                Piso {floor}
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                {floorRooms.map((room) => (
                                    <RoomCard key={room.id} room={room} onStatusChange={handleStatusChange} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <Card className="text-center py-16 text-slate-500">
                    <h3 className="text-lg font-semibold">No se encontraron habitaciones</h3>
                    <p>Prueba a cambiar o reiniciar los filtros.</p>
                </Card>
            )}
        </div>
    </PageLayout>
  );
};

export default RoomsPage;