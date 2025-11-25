import React, { useState, useEffect, useRef } from 'react';
import { 
  Moon, 
  Sun, 
  BedDouble, 
  Activity, 
  Pill, 
  Calendar, 
  PlusCircle, 
  Trash2, 
  BarChart3, 
  AlertTriangle,
  Clock,
  Brain,
  CheckCircle2,
  XCircle,
  Sunrise,
  Info,
  Download,
  Upload,
  Settings,
  Sheet,
  Link,
  Loader2
} from 'lucide-react';

// Definición de tipos
type Hallucination = {
  id?: number;
  type: string;
  description: string;
  severity: number;
};

type Entry = {
  id: number;
  date: string;
  bedTime: string;
  wakeTime: string;
  sleepHours: number;
  sleepQuality: string;
  stressLevel: number;
  excitants: boolean;
  routineMedicationTaken: boolean;
  routineMedicationDetails: string;
  invegaDose: number;
  lorazepamDose: number;
  rescueMedicationTaken: boolean;
  rescueMedicationDose: string;
  hallucinations: Hallucination[];
};

const App = () => {
  // --- ESTADOS ---
  const [entries, setEntries] = useState<Entry[]>(() => {
    const saved = localStorage.getItem('neuroTrackerEntries');
    return saved ? JSON.parse(saved) : [];
  });

  const [googleSheetUrl, setGoogleSheetUrl] = useState(() => {
    return localStorage.getItem('googleSheetUrl') || '';
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Opciones de dosis
  const invegaOptions = [6, 4.5, 3, 1.5];
  const lorazepamOptions = [2, 1.75, 1.5, 1.25, 1, 0.75, 0.5, 0.25];

  // --- FORMULARIO (Estado Inicial) ---
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    bedTime: '23:00',
    wakeTime: '09:00',
    sleepHours: 10,
    sleepQuality: 'regular',
    stressLevel: 3,
    excitants: false,
    routineMedicationTaken: true,
    routineMedicationDetails: '6mg Invega + 2mg Lorazepam',
    invegaDose: 6,
    lorazepamDose: 2,
    rescueMedicationTaken: false,
    rescueMedicationDose: '',
    hallucinations: [] as Hallucination[]
  });

  // Estado temporal para añadir alucinaciones
  const [tempHallucination, setTempHallucination] = useState({
    type: 'diurna',
    description: '',
    severity: 5
  });

  // --- EFECTOS ---
  
  // Guardar URL Google Sheets
  useEffect(() => {
    localStorage.setItem('googleSheetUrl', googleSheetUrl);
  }, [googleSheetUrl]);

  // Guardar Entradas en LocalStorage
  useEffect(() => {
    localStorage.setItem('neuroTrackerEntries', JSON.stringify(entries));
  }, [entries]);

  // Cálculo automático de horas de sueño
  useEffect(() => {
    if (formData.bedTime && formData.wakeTime) {
      const [bedH, bedM] = formData.bedTime.split(':').map(Number);
      const [wakeH, wakeM] = formData.wakeTime.split(':').map(Number);

      let bedDate = new Date();
      bedDate.setHours(bedH, bedM, 0);

      let wakeDate = new Date();
      wakeDate.setHours(wakeH, wakeM, 0);

      if (wakeDate <= bedDate) {
        wakeDate.setDate(wakeDate.getDate() + 1);
      }

      const diffMs = wakeDate.getTime() - bedDate.getTime();
      const diffHrs = diffMs / (1000 * 60 * 60);
      const rounded = Math.round(diffHrs * 10) / 10;

      if (rounded >= 0) {
        setFormData(prev => {
            if (prev.sleepHours === rounded) return prev;
            return { ...prev, sleepHours: rounded };
        });
      }
    }
  }, [formData.bedTime, formData.wakeTime]);

  // --- HANDLERS ---

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let newValue: any = value;

    if (type === 'checkbox') {
      newValue = (e.target as HTMLInputElement).checked;
    } else if (type === 'number' || name === 'invegaDose' || name === 'lorazepamDose') {
      newValue = Number(value);
    }

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));
  };

  const addHallucinationToForm = () => {
    if (!tempHallucination.description) return;
    setFormData(prev => ({
      ...prev,
      hallucinations: [...prev.hallucinations, { ...tempHallucination, id: Date.now() }]
    }));
    setTempHallucination({ type: 'diurna', description: '', severity: 5 });
  };

  const removeHallucinationFromForm = (id: number) => {
    setFormData(prev => ({
      ...prev,
      hallucinations: prev.hallucinations.filter(h => h.id !== id)
    }));
  };

  // Enviar a Google Sheets
  const saveToGoogleSheets = async (entry: Entry) => {
    if (!googleSheetUrl) return;

    setIsSyncing(true);
    try {
      await fetch(googleSheetUrl, {
        method: 'POST',
        mode: 'no-cors', 
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry)
      });
      console.log('Enviado a Google Sheets');
    } catch (error) {
      console.error('Error enviando a Google Sheets', error);
      alert('Hubo un error al conectar con Google Sheets, pero el dato se guardó en la App.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: Entry = { ...formData, id: Date.now() };
    
    setEntries([newEntry, ...entries]);
    
    if (googleSheetUrl) {
      await saveToGoogleSheets(newEntry);
    }

    setCurrentView('dashboard');
    setFormData({
      date: new Date().toISOString().split('T')[0],
      bedTime: '23:00',
      wakeTime: '09:00',
      sleepHours: 10,
      sleepQuality: 'regular',
      stressLevel: 3,
      excitants: false,
      routineMedicationTaken: true,
      routineMedicationDetails: '6mg Invega + 2mg Lorazepam',
      invegaDose: 6,
      lorazepamDose: 2,
      rescueMedicationTaken: false,
      rescueMedicationDose: '',
      hallucinations: []
    });
  };

  const deleteEntry = (id: number) => {
    if (window.confirm('¿Estás seguro de borrar este registro?')) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  // Import/Export
  const exportData = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `neurodiario_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result as string;
        const imported = JSON.parse(result);
        if (Array.isArray(imported)) {
          if(window.confirm(`Se cargarán ${imported.length} registros. ¿Continuar?`)) {
            setEntries(imported);
            alert('Datos importados.');
          }
        } else { alert('Formato incorrecto.'); }
      } catch (error) { alert('Error al leer archivo.'); }
    };
    reader.readAsText(file);
  };

  // Cálculos
  const averageSleep = entries.length > 0 
    ? (entries.reduce((acc, curr) => acc + Number(curr.sleepHours), 0) / entries.length).toFixed(1)
    : "0";

  const totalHallucinationsLast7Days = entries
    .slice(0, 7)
    .reduce((acc, curr) => acc + curr.hallucinations.length, 0);

  const SeverityBadge = ({ severity }: { severity: number }) => {
    let color = 'bg-green-100 text-green-800';
    if (severity > 3) color = 'bg-yellow-100 text-yellow-800';
    if (severity > 7) color = 'bg-red-100 text-red-800';
    return <span className={`px-2 py-1 rounded-full text-xs font-bold ${color}`}>Nivel {severity}</span>;
  };

  // --- RENDER FUNCTIONS (Usamos funciones en vez de Componentes para evitar el salto de foco) ---

  const renderDashboard = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-600 mb-1">
            <BedDouble size={20} />
            <span className="text-sm font-medium">Media Sueño</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">{averageSleep}h</p>
          <p className="text-xs text-slate-500">Global</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
          <div className="flex items-center gap-2 text-purple-600 mb-1">
            <Activity size={20} />
            <span className="text-sm font-medium">Eventos</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">{totalHallucinationsLast7Days}</p>
          <p className="text-xs text-slate-500">Últimos 7 registros</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-4 text-white shadow-md">
        <div className="flex items-start gap-3">
          <Moon className="shrink-0 mt-1" />
          <div>
            <h3 className="font-bold">Prioridad: Dormir Bien</h3>
            <p className="text-sm text-blue-100 mt-1">Rutina estable = Menos síntomas.</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-700 mb-3 flex items-center gap-2">
          <Clock size={20} /> Últimos Días
        </h3>
        {entries.length === 0 ? (
          <div className="text-center py-8 bg-slate-50 rounded-lg text-slate-400">No hay registros aún.</div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {entries.slice(0, 5).map(entry => (
              <div key={entry.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-bold text-slate-700">{new Date(entry.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                      <BedDouble size={14} /> <span>{entry.sleepHours}h</span>
                      <span className="text-slate-300">|</span>
                      <span className="text-xs flex items-center gap-1"><Moon size={10} /> {entry.bedTime}</span>
                      <span className="text-xs flex items-center gap-1"><Sun size={10} /> {entry.wakeTime}</span>
                    </div>
                  </div>
                  {entry.rescueMedicationTaken && (
                    <span className="bg-red-50 text-red-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 border border-red-100">
                      <Pill size={12} /> +{entry.rescueMedicationDose || '?'}mg
                    </span>
                  )}
                </div>
                
                {/* Resumen Dosis */}
                {entry.routineMedicationTaken && (entry.invegaDose !== 6 || entry.lorazepamDose !== 2) && (
                   <div className="mb-2 text-xs bg-teal-50 text-teal-700 px-2 py-1 rounded inline-block border border-teal-100">
                      Ajuste: Inv {entry.invegaDose}mg / Lor {entry.lorazepamDose}mg
                   </div>
                )}

                {entry.hallucinations.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {entry.hallucinations.map((h, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-50 p-2 rounded text-sm">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${h.type === 'diurna' ? 'bg-yellow-400' : 'bg-indigo-400'}`}></span>
                          <span className="text-slate-700 font-medium capitalize">{h.type}:</span>
                          <span className="text-slate-600 truncate max-w-[150px]">{h.description}</span>
                        </div>
                        <SeverityBadge severity={h.severity} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle2 size={14} /> Sin alucinaciones
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderNewEntry = () => (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20 animate-fade-in">
      <h2 className="text-xl font-bold text-slate-800 mb-4">Nuevo Registro</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SECCIÓN SUEÑO */}
        <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-semibold text-indigo-600 flex items-center gap-2 mb-4">
            <BedDouble size={20} /> Sueño y Descanso
          </h3>
          
          <div className="mb-4 bg-blue-50 p-3 rounded-lg border border-blue-100">
            <label className="block text-xs font-bold text-blue-800 mb-1">Fecha del registro</label>
            <input 
              type="date" 
              name="date"
              required
              value={formData.date}
              onChange={handleInputChange}
              className="w-full p-2 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-700"
            />
            <p className="text-xs text-blue-600 mt-1 flex items-center gap-1"><Info size={12}/> Apunta el día que te despiertas.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1"><Moon size={12}/> Acostarse</label>
              <input 
                type="time" name="bedTime" required
                value={formData.bedTime} onChange={handleInputChange}
                className="w-full p-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1"><Sunrise size={12}/> Despertar</label>
              <input 
                type="time" name="wakeTime" required
                value={formData.wakeTime} onChange={handleInputChange}
                className="w-full p-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium text-slate-500 mb-1">Horas dormidas: <span className="font-bold text-indigo-600 text-base ml-1">{formData.sleepHours}h</span></label>
            <input 
              type="range" name="sleepHours" min="0" max="16" step="0.5"
              value={formData.sleepHours} onChange={handleInputChange}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </section>

        <div className="space-y-6">
          {/* SECCIÓN MEDICACIÓN */}
          <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-teal-600 flex items-center gap-2 mb-4">
              <Pill size={20} /> Medicación
            </h3>

            <div className="bg-teal-50 p-3 rounded-lg border border-teal-100 mb-4">
              <label className="flex items-center justify-between cursor-pointer mb-2">
                <span className="block text-sm font-bold text-teal-800">Tratamiento Habitual</span>
                <div className="relative">
                  <input 
                    type="checkbox" name="routineMedicationTaken"
                    className="sr-only peer"
                    checked={formData.routineMedicationTaken}
                    onChange={handleInputChange}
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                </div>
              </label>

              {formData.routineMedicationTaken && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-teal-200 mt-2">
                  <div>
                    <label className="block text-xs font-bold text-teal-700 mb-1">Invega (mg)</label>
                    <select 
                      name="invegaDose"
                      value={formData.invegaDose}
                      onChange={handleInputChange}
                      className="w-full p-2 text-sm rounded border border-teal-300 bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                    >
                      {invegaOptions.map(d => <option key={d} value={d}>{d} mg</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-teal-700 mb-1">Lorazepam (mg)</label>
                    <select 
                      name="lorazepamDose"
                      value={formData.lorazepamDose}
                      onChange={handleInputChange}
                      className="w-full p-2 text-sm rounded border border-teal-300 bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                    >
                      {lorazepamOptions.map(d => <option key={d} value={d}>{d} mg</option>)}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className={`p-3 rounded-lg border transition-colors ${formData.rescueMedicationTaken ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
              <label className="flex items-center justify-between cursor-pointer mb-2">
                <span className={`block text-sm font-bold ${formData.rescueMedicationTaken ? 'text-red-800' : 'text-slate-700'}`}>Medicación Rescate</span>
                <div className="relative">
                  <input 
                    type="checkbox" name="rescueMedicationTaken"
                    className="sr-only peer"
                    checked={formData.rescueMedicationTaken}
                    onChange={handleInputChange}
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                </div>
              </label>
              
              {formData.rescueMedicationTaken && (
                <div className="mt-2 pt-2 border-t border-red-100">
                  <label className="block text-xs font-bold text-red-700 mb-1">Dosis extra (mg)</label>
                  <input 
                    type="text" name="rescueMedicationDose"
                    placeholder="Ej: 1mg"
                    value={formData.rescueMedicationDose}
                    onChange={handleInputChange}
                    className="w-full p-2 text-sm rounded border border-red-300 focus:ring-2 focus:ring-red-200 outline-none"
                  />
                </div>
              )}
            </div>
          </section>

          {/* SECCIÓN CONTEXTO */}
          <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-orange-600 flex items-center gap-2 mb-4">
              <AlertTriangle size={20} /> Factores
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="flex justify-between text-sm font-medium text-slate-600 mb-1">
                  <span>Nivel de Estrés</span>
                  <span className="text-orange-600 font-bold">{formData.stressLevel}/5</span>
                </label>
                <input 
                  type="range" name="stressLevel" min="1" max="5" step="1"
                  value={formData.stressLevel} onChange={handleInputChange}
                  className="w-full h-2 bg-orange-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>Relajado</span><span>Muy Estresado</span>
                </div>
              </div>

              <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                <input 
                  type="checkbox" name="excitants"
                  checked={formData.excitants} onChange={handleInputChange}
                  className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500" 
                />
                <span className="text-slate-700 text-sm">Consumí excitantes (café, té, etc.)</span>
              </label>
            </div>
          </section>
        </div>
      </div>

      {/* SECCIÓN ALUCINACIONES */}
      <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 mt-6">
        <h3 className="font-semibold text-purple-600 flex items-center gap-2 mb-4">
          <Brain size={20} /> Alucinaciones
        </h3>

        {formData.hallucinations.length > 0 && (
          <div className="mb-4 space-y-2">
            {formData.hallucinations.map(h => (
              <div key={h.id} className="flex justify-between items-center bg-purple-50 p-3 rounded-lg border border-purple-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase text-purple-700 bg-purple-200 px-1.5 py-0.5 rounded">{h.type}</span>
                    <span className="text-xs font-bold text-slate-500">Nvl {h.severity}</span>
                  </div>
                  <p className="text-sm text-slate-800 mt-1">{h.description}</p>
                </div>
                <button type="button" onClick={() => removeHallucinationFromForm(h.id!)} className="text-red-400 hover:text-red-600 p-1">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <select 
              className="p-2 text-sm rounded border border-slate-300"
              value={tempHallucination.type}
              onChange={(e) => setTempHallucination({...tempHallucination, type: e.target.value})}
            >
              <option value="diurna">Diurna</option>
              <option value="hipnagogica">Hipnagógica</option>
            </select>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Nivel:</span>
              <input 
                type="number" min="1" max="10"
                className="p-2 text-sm rounded border border-slate-300 w-16"
                value={tempHallucination.severity}
                onChange={(e) => setTempHallucination({...tempHallucination, severity: Number(e.target.value)})}
              />
            </div>
          </div>
          <input 
            type="text"
            placeholder="Descripción..."
            className="w-full p-2 text-sm rounded border border-slate-300 mb-3"
            value={tempHallucination.description}
            onChange={(e) => setTempHallucination({...tempHallucination, description: e.target.value})}
          />
          <button 
            type="button" onClick={addHallucinationToForm}
            disabled={!tempHallucination.description}
            className="w-full py-2 bg-white border border-purple-300 text-purple-700 rounded hover:bg-purple-50 text-sm font-medium flex justify-center items-center gap-2 disabled:opacity-50"
          >
            <PlusCircle size={16} /> Añadir
          </button>
        </div>
      </section>

      <button 
        type="submit" disabled={isSyncing}
        className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all flex justify-center items-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-wait"
      >
        {isSyncing ? <><Loader2 className="animate-spin" size={20} /> Guardando...</> : <><CheckCircle2 size={20} /> Guardar Registro</>}
      </button>
    </form>
  );

  const renderHistory = () => (
    <div className="space-y-4 pb-20 animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-slate-800">Historial</h2>
        <button onClick={() => setCurrentView('settings')} className="text-slate-500 hover:text-indigo-600 p-2 bg-slate-100 rounded-full">
          <Settings size={20} />
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-center text-slate-400 mt-10">Sin historial.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {entries.map(entry => (
            <div key={entry.id} className="bg-white p-4 rounded-xl shadow border border-slate-200">
              <div className="flex justify-between items-start mb-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="font-bold text-lg text-slate-800">{new Date(entry.date).toLocaleDateString('es-ES')}</span>
                  <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-2">
                    <span className="flex items-center gap-1"><Moon size={12}/> {entry.bedTime}</span>
                    <span className="text-slate-300">|</span>
                    <span className="flex items-center gap-1"><Sunrise size={12}/> {entry.wakeTime}</span>
                    <span className="text-slate-300">|</span>
                    <span>{entry.sleepHours}h</span>
                  </div>
                </div>
                <button onClick={() => deleteEntry(entry.id)} className="text-slate-300 hover:text-red-500"><Trash2 size={18} /></button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-xs text-slate-400 block">Estrés</span>
                  <span className="font-medium text-slate-700">{entry.stressLevel}/5</span>
                </div>
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-xs text-slate-400 block">Excitantes</span>
                  <span className="font-medium text-slate-700">{entry.excitants ? 'Sí' : 'No'}</span>
                </div>
              </div>
              
              <div className="mb-3 bg-teal-50 p-2 rounded text-sm border border-teal-100">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-teal-700 text-xs font-bold">Med. Habitual</span>
                    {entry.routineMedicationTaken ? <CheckCircle2 size={14} className="text-teal-600" /> : <XCircle size={14} className="text-red-400" />}
                </div>
                {entry.routineMedicationTaken && (
                  <div className="text-xs text-teal-600 mt-1">Inv: {entry.invegaDose}mg | Lor: {entry.lorazepamDose}mg</div>
                )}
                {entry.rescueMedicationTaken && (
                  <div className="flex justify-between items-center mt-1 pt-1 border-t border-teal-200 text-red-700">
                      <span className="text-xs font-bold">Rescate</span>
                      <span className="text-xs font-mono bg-red-100 px-1 rounded">{entry.rescueMedicationDose || '?'}mg</span>
                  </div>
                )}
              </div>

              {entry.hallucinations.length > 0 && (
                <div className="mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Síntomas</span>
                  <ul className="mt-1 space-y-1">
                    {entry.hallucinations.map((h, i) => (
                      <li key={i} className="text-sm text-slate-700 flex justify-between">
                        <span>• {h.type}: {h.description}</span>
                        <span className="text-xs bg-slate-100 px-1 rounded text-slate-500">Nvl {h.severity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6 pb-20 animate-fade-in">
      <h2 className="text-xl font-bold text-slate-800 mb-4">Configuración</h2>
      
      <div className="bg-white p-5 rounded-xl shadow-sm border border-green-100">
        <h3 className="font-semibold text-green-700 flex items-center gap-2 mb-4"><Sheet size={20} /> Google Sheets</h3>
        <div className="mb-2">
          <label className="text-xs font-bold text-slate-600 block mb-1">URL del Script</label>
          <input 
            type="text" placeholder="https://script.google.com/..."
            className="w-full p-2 text-sm rounded border border-slate-300 focus:ring-2 focus:ring-green-500 outline-none"
            value={googleSheetUrl}
            onChange={(e) => setGoogleSheetUrl(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 p-2 rounded">
           <Link size={14} /> <span>{googleSheetUrl ? 'Conectado' : 'Sin conectar'}</span>
        </div>
      </div>
      
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-700 flex items-center gap-2 mb-4"><Settings size={20} /> Datos Locales</h3>
        <div className="flex flex-col gap-3">
          <button onClick={exportData} className="w-full flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 py-3 rounded-lg border border-indigo-200 hover:bg-indigo-100 font-medium">
            <Download size={18} /> Exportar Copia
          </button>
          <div className="relative">
            <input type="file" ref={fileInputRef} onChange={importData} accept=".json" className="hidden" />
            <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 bg-slate-50 text-slate-700 py-3 rounded-lg border border-slate-200 hover:bg-slate-100 font-medium">
              <Upload size={18} /> Importar Copia
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 pb-20">
      <div className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-indigo-700"><Brain size={28} /><h1 className="text-xl font-bold tracking-tight">NeuroDiario</h1></div>
          <div className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{entries.length} Registros</div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-6">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'new' && renderNewEntry()}
        {currentView === 'history' && renderHistory()}
        {currentView === 'settings' && renderSettings()}
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
        <div className="max-w-4xl mx-auto flex justify-around p-3">
          <button onClick={() => setCurrentView('dashboard')} className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors ${currentView === 'dashboard' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>
            <BarChart3 size={24} /><span>Resumen</span>
          </button>
          <button onClick={() => setCurrentView('new')} className={`flex flex-col items-center gap-1 -mt-8`}>
            <div className={`p-4 rounded-full shadow-lg transition-transform hover:scale-105 ${currentView === 'new' ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : 'bg-indigo-500 text-white'}`}>
              <PlusCircle size={28} />
            </div>
            <span className={`text-xs font-medium ${currentView === 'new' ? 'text-indigo-600' : 'text-slate-400'}`}>Registrar</span>
          </button>
          <button onClick={() => setCurrentView('history')} className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors ${currentView === 'history' || currentView === 'settings' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>
            <Calendar size={24} /><span>Historial</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;